import { beforeEach, describe, expect, it, vi } from 'vitest';

const { runGit } = vi.hoisted(() => ({ runGit: vi.fn() }));
vi.mock('../../src/features/git/helpers/git-cli', () => ({ runGit }));

import { GitService } from '../../src/features/git/git.service';
import { GitController } from '../../src/features/git/git.controller';
import { state, fs, resetVscodeMock } from '../mocks/vscode';
import { IBroadcaster, IClientSession, OutboundMessage } from '../../src/common/types';

const encode = (t: string) => new TextEncoder().encode(t);

function hunkRepo(statusSpy = vi.fn()) {
  return {
    rootUri: { fsPath: '/repo' },
    state: {
      HEAD: { name: 'main' },
      mergeChanges: [],
      untrackedChanges: [],
      workingTreeChanges: [{ uri: { fsPath: '/repo/a.ts' }, status: 5 }],
      indexChanges: [],
      onDidChange: () => ({ dispose() {} })
    },
    buffer: async (ref: string, p: string) => encode(`${ref}:${p}`),
    add: async () => {},
    revert: async () => {},
    status: statusSpy
  };
}

function extensionWith(repo: unknown) {
  const api = {
    git: { path: '/usr/bin/git' },
    repositories: [repo],
    onDidOpenRepository: () => ({ dispose() {} }),
    onDidCloseRepository: () => ({ dispose() {} })
  };
  return { isActive: true, exports: { getAPI: () => api } };
}

async function service(statusSpy = vi.fn()) {
  state.extension = extensionWith(hunkRepo(statusSpy));
  const svc = new GitService();
  await svc.activate();
  return svc;
}

describe('GitService.stageHunk — sets the INDEX blob to the client-computed content', () => {
  beforeEach(() => {
    resetVscodeMock();
    fs.readFile.mockResolvedValue(new TextEncoder().encode('DISK'));
    runGit.mockReset();
    runGit.mockImplementation((_git, _cwd, args) => {
      if (args[0] === 'hash-object') return Promise.resolve('deadbeef\n');
      if (args[0] === 'ls-files') return Promise.resolve('100755 deadbeef 0\ta.ts\n');
      return Promise.resolve('');
    });
  });

  it('hashes the content, preserves the file mode, and updates the index (no disk write)', async () => {
    const status = vi.fn();
    const svc = await service(status);
    await svc.stageHunk({ root: '/repo', path: 'a.ts', content: 'line1\nLINE2\nline3\n' });

    const hash = runGit.mock.calls.find((c) => c[2][0] === 'hash-object')!;
    expect(hash[2]).toEqual(['hash-object', '-w', '--path', 'a.ts', '--stdin']);
    expect(hash[3]).toBe('line1\nLINE2\nline3\n');
    const update = runGit.mock.calls.find((c) => c[2][0] === 'update-index')!;
    expect(update[2]).toEqual(['update-index', '--cacheinfo', '100755,deadbeef,a.ts']);
    expect(fs.writeFile).not.toHaveBeenCalled();
    expect(status).toHaveBeenCalled();
  });

  it('falls back to mode 100644 when ls-files gives nothing parseable', async () => {
    runGit.mockImplementation((_g, _c, args) =>
      Promise.resolve(args[0] === 'hash-object' ? 'sha\n' : args[0] === 'ls-files' ? '' : '')
    );
    const svc = await service();
    await svc.stageHunk({ root: '/repo', path: 'a.ts', content: 'x' });
    const update = runGit.mock.calls.find((c) => c[2][0] === 'update-index')!;
    expect(update[2][2]).toBe('100644,sha,a.ts');
  });

  it('rejects a path escaping the repository before running any git', async () => {
    const svc = await service();
    await expect(svc.stageHunk({ root: '/repo', path: '../../etc/passwd', content: 'x' })).rejects.toThrow(/outside the repository/);
    expect(runGit).not.toHaveBeenCalled();
  });
});

describe('GitService.revertHunk — writes the working file, never the index', () => {
  beforeEach(() => {
    resetVscodeMock();
    fs.readFile.mockResolvedValue(new TextEncoder().encode('DISK'));
    runGit.mockReset();
    fs.writeFile.mockResolvedValue(undefined);
  });

  it('writes the client content to disk and refreshes, calling no git plumbing', async () => {
    const status = vi.fn();
    const svc = await service(status);
    await svc.revertHunk({ root: '/repo', path: 'a.ts', content: 'reverted\n' });

    expect(fs.writeFile).toHaveBeenCalledTimes(1);
    const [uri, bytes] = fs.writeFile.mock.calls[0];
    expect(uri.fsPath).toBe('/repo/a.ts');
    expect(new TextDecoder().decode(bytes)).toBe('reverted\n');
    expect(runGit).not.toHaveBeenCalled();
    expect(status).toHaveBeenCalled();
  });

  it('rejects a path escaping the repository', async () => {
    const svc = await service();
    await expect(svc.revertHunk({ root: '/repo', path: '../escape', content: 'x' })).rejects.toThrow(/outside the repository/);
    expect(fs.writeFile).not.toHaveBeenCalled();
  });
});

function makeClient(): IClientSession & { sent: OutboundMessage[] } {
  const sent: OutboundMessage[] = [];
  return { id: 'c1', sent, send: (m) => sent.push(m as OutboundMessage), close: vi.fn() };
}

const broadcaster: IBroadcaster = { broadcast: vi.fn(), sendTo: vi.fn() };
const presence = { selfId: 'w1' } as never;

describe('GitController — hunk actions require a path AND content', () => {
  beforeEach(() => {
    resetVscodeMock();
    fs.readFile.mockResolvedValue(new TextEncoder().encode('DISK'));
    runGit.mockResolvedValue('sha\n');
  });

  it('broadcasts a fresh tree after a stageHunk so every device updates in realtime', async () => {
    const broadcasts: OutboundMessage[] = [];
    const spyBroadcaster: IBroadcaster = { broadcast: (m) => broadcasts.push(m as OutboundMessage), sendTo: vi.fn() };
    state.extension = extensionWith(hunkRepo());
    const controller = new GitController(spyBroadcaster, new GitService(), presence);
    await controller.initialize();
    const client = makeClient();
    await controller.handle(
      { id: 'm0', channel: 'git', action: 'stageHunk', payload: { root: '/repo', path: 'a.ts', content: 'x' } },
      client
    );

    expect(client.sent[0]).toMatchObject({ id: 'm0', event: 'content' });
    expect(broadcasts.some((m) => m.event === 'tree')).toBe(true);
  });

  it('errors a stageHunk missing content instead of staging an undefined blob', async () => {
    state.extension = extensionWith(hunkRepo());
    const controller = new GitController(broadcaster, new GitService(), presence);
    await controller.initialize();
    const client = makeClient();
    await controller.handle({ id: 'm1', channel: 'git', action: 'stageHunk', payload: { path: 'a.ts' } }, client);
    expect(client.sent[0]).toMatchObject({ id: 'm1', event: 'error' });
  });

  it('errors a revertHunk missing a path', async () => {
    state.extension = extensionWith(hunkRepo());
    const controller = new GitController(broadcaster, new GitService(), presence);
    await controller.initialize();
    const client = makeClient();
    await controller.handle({ id: 'm2', channel: 'git', action: 'revertHunk', payload: { content: 'x' } }, client);
    expect(client.sent[0]).toMatchObject({ id: 'm2', event: 'error' });
  });
});
