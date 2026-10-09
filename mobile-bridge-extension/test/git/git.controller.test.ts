import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GitController } from '../../src/features/git/git.controller';
import { GitService } from '../../src/features/git/git.service';
import { PresenceService } from '../../src/features/presence';
import { IBroadcaster, IClientSession, OutboundMessage } from '../../src/common/types';
import { state, resetVscodeMock } from '../mocks/vscode';

const SELF = 'win_self_1';

function repo(onChange: { fire?: () => void }, calls?: string[]) {
  return {
    rootUri: { fsPath: '/repo' },
    state: {
      HEAD: { name: 'main' },
      workingTreeChanges: [{ uri: { fsPath: '/repo/a.ts' }, status: 5 }],
      indexChanges: [{ uri: { fsPath: '/repo/b.ts' }, status: 1 }],
      onDidChange: (listener: () => void) => {
        onChange.fire = listener;
        return { dispose() {} };
      }
    },
    buffer: async (ref: string, path: string) => new TextEncoder().encode(`${ref}:${path}`),
    add: async (paths: string[]) => { calls?.push(`add:${paths.join(',')}`); },
    revert: async (paths: string[]) => { calls?.push(`revert:${paths.join(',')}`); },
    clean: async () => { calls?.push('clean'); }
  };
}

function extensionWith(repos: unknown[]) {
  const api = {
    repositories: repos,
    onDidOpenRepository: () => ({ dispose() {} }),
    onDidCloseRepository: () => ({ dispose() {} })
  };
  return { isActive: true, exports: { getAPI: () => api } };
}

function makeBroadcaster(): IBroadcaster & { broadcasted: OutboundMessage[] } {
  const broadcasted: OutboundMessage[] = [];
  return { broadcasted, broadcast: (m: OutboundMessage) => broadcasted.push(m), sendTo: vi.fn() };
}

function makeClient(): IClientSession & { sent: OutboundMessage[] } {
  const sent: OutboundMessage[] = [];
  return { id: 'c1', sent, send: (m) => sent.push(m as OutboundMessage), close: vi.fn() };
}

function makePresence(): PresenceService {
  return { selfId: SELF } as unknown as PresenceService;
}

describe('GitController', () => {
  beforeEach(() => resetVscodeMock());

  it('pushes a fresh tree stamped with this window when the machine changes the repo', async () => {
    const change: { fire?: () => void } = {};
    state.extension = extensionWith([repo(change)]);
    const broadcaster = makeBroadcaster();
    const controller = new GitController(broadcaster, new GitService(), makePresence());
    await controller.initialize();

    expect(change.fire).toBeDefined();
    change.fire?.();

    const tree = broadcaster.broadcasted.find((m) => m.event === 'tree');
    expect(tree).toBeDefined();
    expect(tree?.channel).toBe('git');
    expect(tree?.window).toBe(SELF);
    expect(broadcaster.broadcasted.some((m) => m.event === 'status')).toBe(true);
  });

  it('echoes the requesting window on a tree response so the phone can key it', async () => {
    state.extension = extensionWith([repo({})]);
    const controller = new GitController(makeBroadcaster(), new GitService(), makePresence());
    await controller.initialize();
    const client = makeClient();

    await controller.handle({ id: 'm1', channel: 'git', action: 'tree', window: 'win_other' }, client);

    expect(client.sent[0]).toMatchObject({ id: 'm1', channel: 'git', event: 'tree', window: 'win_other' });
  });

  it('answers a content request with no path with an explicit error rather than dropping it', async () => {
    state.extension = extensionWith([repo({})]);
    const controller = new GitController(makeBroadcaster(), new GitService(), makePresence());
    await controller.initialize();
    const client = makeClient();

    await controller.handle({ id: 'm2', channel: 'git', action: 'content', payload: { staged: false } }, client);

    expect(client.sent[0]).toMatchObject({ id: 'm2', channel: 'git', event: 'error' });
    expect(client.sent[0].error).toBeTruthy();
  });
});

describe('GitController stage/unstage — must never destroy working-tree content', () => {
  beforeEach(() => resetVscodeMock());

  it('stage runs git add on the absolute path and answers with the fresh tree', async () => {
    const calls: string[] = [];
    state.extension = extensionWith([repo({}, calls)]);
    const controller = new GitController(makeBroadcaster(), new GitService(), makePresence());
    await controller.initialize();
    const client = makeClient();

    await controller.handle(
      { id: 'm1', channel: 'git', action: 'stage', payload: { root: '/repo', path: 'a.ts' }, window: 'w1' },
      client
    );

    expect(calls).toEqual(['add:/repo/a.ts']);
    expect(client.sent[0]).toMatchObject({ id: 'm1', channel: 'git', event: 'tree', window: 'w1' });
  });

  it('unstage runs revert (git reset HEAD) — NOT clean, which would discard the user\'s edits', async () => {
    const calls: string[] = [];
    state.extension = extensionWith([repo({}, calls)]);
    const controller = new GitController(makeBroadcaster(), new GitService(), makePresence());
    await controller.initialize();
    const client = makeClient();

    await controller.handle(
      { id: 'm2', channel: 'git', action: 'unstage', payload: { root: '/repo', path: 'b.ts' }, window: 'w1' },
      client
    );

    expect(calls).toEqual(['revert:/repo/b.ts']);
    expect(calls).not.toContain('clean');
    expect(client.sent[0]).toMatchObject({ event: 'tree' });
  });

  it('never calls clean/discard on any git action', async () => {
    const calls: string[] = [];
    state.extension = extensionWith([repo({}, calls)]);
    const controller = new GitController(makeBroadcaster(), new GitService(), makePresence());
    await controller.initialize();
    const client = makeClient();

    for (const action of ['stage', 'unstage']) {
      await controller.handle(
        { id: action, channel: 'git', action, payload: { root: '/repo', path: 'a.ts' } },
        client
      );
    }
    expect(calls.some((c) => c.startsWith('clean'))).toBe(false);
  });

  it('rejects a stage with no path instead of acting on the whole repo', async () => {
    const calls: string[] = [];
    state.extension = extensionWith([repo({}, calls)]);
    const controller = new GitController(makeBroadcaster(), new GitService(), makePresence());
    await controller.initialize();
    const client = makeClient();

    await controller.handle({ id: 'm3', channel: 'git', action: 'stage', payload: {} }, client);

    expect(client.sent[0]).toMatchObject({ event: 'error' });
    expect(calls).toEqual([]);
  });
});

describe('GitController stageAll/unstageAll — group operations', () => {
  beforeEach(() => resetVscodeMock());

  async function build(calls: string[]) {
    state.extension = extensionWith([repo({}, calls)]);
    const controller = new GitController(makeBroadcaster(), new GitService(), makePresence());
    await controller.initialize();
    return controller;
  }

  it('stageAll adds every working-tree path (untracked included) and answers with the tree', async () => {
    const calls: string[] = [];
    const controller = await build(calls);
    const client = makeClient();

    await controller.handle(
      { id: 'a1', channel: 'git', action: 'stageAll', payload: { root: '/repo' }, window: 'w1' },
      client
    );

    expect(calls).toEqual(['add:/repo/a.ts']);
    expect(client.sent[0]).toMatchObject({ id: 'a1', channel: 'git', event: 'tree', window: 'w1' });
  });

  it('unstageAll reverts every staged path — never clean, so no edit is discarded', async () => {
    const calls: string[] = [];
    const controller = await build(calls);
    const client = makeClient();

    await controller.handle(
      { id: 'a2', channel: 'git', action: 'unstageAll', payload: { root: '/repo' }, window: 'w1' },
      client
    );

    expect(calls).toEqual(['revert:/repo/b.ts']);
    expect(calls.some((c) => c.startsWith('clean'))).toBe(false);
    expect(client.sent[0]).toMatchObject({ event: 'tree' });
  });

  it('is a no-op git call when the group is empty, still answering with the tree', async () => {
    const calls: string[] = [];
    state.extension = extensionWith([
      {
        rootUri: { fsPath: '/repo' },
        state: {
          HEAD: { name: 'main' },
          workingTreeChanges: [],
          indexChanges: [],
          onDidChange: () => ({ dispose() {} })
        },
        buffer: async (ref: string, path: string) => new TextEncoder().encode(`${ref}:${path}`),
        add: async () => { calls.push('add'); },
        revert: async () => { calls.push('revert'); },
        clean: async () => { calls.push('clean'); }
      }
    ]);
    const controller = new GitController(makeBroadcaster(), new GitService(), makePresence());
    await controller.initialize();
    const client = makeClient();

    await controller.handle(
      { id: 'a3', channel: 'git', action: 'stageAll', payload: { root: '/repo' } },
      client
    );

    expect(calls).toEqual([]);
    expect(client.sent[0]).toMatchObject({ event: 'tree' });
  });
});
