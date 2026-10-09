import { beforeEach, describe, expect, it } from 'vitest';
import { GitService } from '../../src/features/git/git.service';
import { state, fs, resetVscodeMock } from '../mocks/vscode';
import { GIT_CONTENT } from '../../src/features/git/constants/git.constants';

function repo(branch: string | undefined) {
  return {
    rootUri: { fsPath: '/repo' },
    state: {
      HEAD: branch === undefined ? undefined : { name: branch },
      workingTreeChanges: [{ uri: { fsPath: '/repo/a.ts' }, status: 5 }],
      indexChanges: [{ uri: { fsPath: '/repo/b.ts' }, status: 1 }],
      onDidChange: () => ({ dispose() {} })
    }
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

describe('GitService', () => {
  beforeEach(() => resetVscodeMock());

  it('returns undefined and no status when the git extension is absent', async () => {
    state.extension = undefined;
    const service = new GitService();
    expect(await service.activate()).toBeUndefined();
    expect(service.status()).toEqual({ available: false, repositories: [] });
  });

  it('maps repository working and staged changes', async () => {
    state.extension = extensionWith([repo('main')]);
    const service = new GitService();
    await service.activate();

    expect(service.status()).toEqual({
      available: true,
      repositories: [
      {
        root: '/repo',
        branch: 'main',
        working: [{ path: '/repo/a.ts', status: 5 }],
        staged: [{ path: '/repo/b.ts', status: 1 }]
      }
      ]
    });
  });

  it('distinguishes git-unavailable from a genuinely empty repo list', async () => {
    const absent = new GitService();
    expect(absent.status()).toEqual({ available: false, repositories: [] });

    state.extension = extensionWith([]);
    const present = new GitService();
    await present.activate();
    expect(present.status()).toEqual({ available: true, repositories: [] });
  });

  it('reports a detached HEAD when no branch name is present', async () => {
    state.extension = extensionWith([repo(undefined)]);
    const service = new GitService();
    await service.activate();
    expect(service.status().repositories[0].branch).toBe('detached');
  });
});

function treeRepo() {
  return {
    rootUri: { fsPath: '/repo' },
    state: {
      HEAD: { name: 'main' },
      workingTreeChanges: [
        { uri: { fsPath: '/repo/src/a.ts' }, status: 5 },
        { uri: { fsPath: '/repo/src/nested/b.ts' }, status: 5 },
        { uri: { fsPath: '/repo/README.md' }, status: 5 }
      ],
      indexChanges: [{ uri: { fsPath: '/repo/src/c.ts' }, status: 1 }],
      onDidChange: () => ({ dispose() {} })
    },
    buffer: async (ref: string, path: string) => new TextEncoder().encode(`${ref}:${path}`)
  };
}

describe('GitService tree', () => {
  beforeEach(() => resetVscodeMock());

  it('reports unavailable when there is no repository', () => {
    const service = new GitService();
    expect(service.tree()).toEqual({ available: false, repositories: [] });
  });

  it('builds staged and working forests of relative paths, nesting shared directories once', async () => {
    state.extension = extensionWith([treeRepo()]);
    const service = new GitService();
    await service.activate();

    const payload = service.tree();
    expect(payload.available).toBe(true);
    expect(payload.repositories).toHaveLength(1);
    const repo = payload.repositories[0];
    expect(repo.root).toBe('/repo');
    expect(repo.name).toBe('repo');
    expect(repo.kind).toBe('repository');
    expect(repo.branch).toBe('main');

    const src = repo.working.find((node) => node.name === 'src');
    expect(src?.type).toBe('dir');
    expect(src?.children?.map((child) => child.name).sort()).toEqual(['a.ts', 'nested']);
    const nested = src?.children?.find((child) => child.name === 'nested');
    expect(nested?.children?.[0]).toMatchObject({ name: 'b.ts', type: 'file', staged: false });
    expect(repo.working.find((node) => node.name === 'README.md')?.type).toBe('file');
    expect(repo.staged[0]).toMatchObject({ name: 'src', type: 'dir' });
    expect(repo.staged[0].children?.[0]).toMatchObject({ name: 'c.ts', staged: true });
  });

  it('lists every repository, tags a worktree by kind, and disambiguates duplicate names', async () => {
    const named = (fsPath: string, branch: string, kind?: string) => ({
      rootUri: { fsPath },
      kind,
      state: {
        HEAD: { name: branch },
        workingTreeChanges: [{ uri: { fsPath: `${fsPath}/x.ts` }, status: 5 }],
        indexChanges: [],
        onDidChange: () => ({ dispose() {} })
      }
    });
    state.extension = extensionWith([
      named('/home/app/repo', 'main'),
      named('/home/wt/repo', 'feature-x', 'worktree'),
      named('/home/lib', 'main')
    ]);
    const service = new GitService();
    await service.activate();

    const repos = service.tree().repositories;
    expect(repos.map((repo) => repo.root)).toEqual(['/home/app/repo', '/home/wt/repo', '/home/lib']);
    expect(repos.map((repo) => repo.name)).toEqual(['repo', 'repo', 'lib']);
    expect(repos.map((repo) => repo.description)).toEqual(['/home/app', '/home/wt', '']);
    expect(repos.map((repo) => repo.kind)).toEqual(['repository', 'worktree', 'repository']);
    expect(repos[1].branch).toBe('feature-x');
  });
});

const encode = (text: string) => new TextEncoder().encode(text);

function contentRepo() {
  return {
    rootUri: { fsPath: '/repo' },
    state: {
      HEAD: { name: 'main' },
      mergeChanges: [],
      untrackedChanges: [{ uri: { fsPath: '/repo/new.ts' }, status: 7 }],
      workingTreeChanges: [
        { uri: { fsPath: '/repo/src/a.ts' }, status: 5 },
        { uri: { fsPath: '/repo/gone.ts' }, status: 6 }
      ],
      indexChanges: [
        { uri: { fsPath: '/repo/src/c.ts' }, status: 0 },
        { uri: { fsPath: '/repo/added.ts' }, status: 1 },
        { uri: { fsPath: '/repo/removed.ts' }, status: 2 },
        { uri: { fsPath: '/repo/to.ts' }, originalUri: { fsPath: '/repo/from.ts' }, status: 3 }
      ],
      onDidChange: () => ({ dispose() {} })
    },
    buffer: async (ref: string, path: string) => encode(`${ref}:${path}`),
    add: async () => {},
    revert: async () => {}
  };
}

async function contentService() {
  state.extension = extensionWith([contentRepo()]);
  const service = new GitService();
  await service.activate();
  return service;
}

describe('GitService content — the two sides VS Code actually diffs', () => {
  beforeEach(() => {
    resetVscodeMock();
    fs.readFile.mockResolvedValue(encode('DISK'));
  });

  it('diffs a STAGED file as HEAD vs the index (never the working tree)', async () => {
    const service = await contentService();
    const payload = await service.content({ root: '/repo', path: 'src/c.ts', staged: true });

    expect(payload.original.text).toBe('HEAD:/repo/src/c.ts');
    expect(payload.modified.text).toBe(':/repo/src/c.ts');
    expect(payload).toMatchObject({ path: 'src/c.ts', staged: true, status: 0 });
  });

  it('diffs an UNSTAGED file as the INDEX vs disk — not HEAD vs disk', async () => {
    const service = await contentService();
    const payload = await service.content({ root: '/repo', path: 'src/a.ts', staged: false });

    expect(payload.original.text).toBe(':/repo/src/a.ts');
    expect(payload.original.text).not.toContain('HEAD');
    expect(payload.modified.text).toBe('DISK');
  });

  it('gives an untracked file an empty original instead of failing to read it from git', async () => {
    const service = await contentService();
    const payload = await service.content({ root: '/repo', path: 'new.ts', staged: false });

    expect(payload.original).toEqual({ text: '', bytes: 0, binary: false, tooLarge: false });
    expect(payload.modified.text).toBe('DISK');
  });

  it('gives a staged-added file an empty original (it does not exist in HEAD)', async () => {
    const service = await contentService();
    expect((await service.content({ root: '/repo', path: 'added.ts', staged: true })).original.text).toBe('');
  });

  it('gives a deleted file an empty modified side rather than reading a missing file', async () => {
    const service = await contentService();
    expect((await service.content({ root: '/repo', path: 'removed.ts', staged: true })).modified.text).toBe('');
    expect((await service.content({ root: '/repo', path: 'gone.ts', staged: false })).modified.text).toBe('');
  });

  it('reads a renamed file original from its PRE-RENAME path, which is what HEAD holds', async () => {
    const service = await contentService();
    expect((await service.content({ root: '/repo', path: 'to.ts', staged: true })).original.text).toBe('HEAD:/repo/from.ts');
  });

  it('flags a binary side instead of shipping mojibake', async () => {
    fs.readFile.mockResolvedValue(new Uint8Array([0x89, 0x50, 0x00, 0x4e]));
    const service = await contentService();
    const payload = await service.content({ root: '/repo', path: 'src/a.ts', staged: false });

    expect(payload.modified).toMatchObject({ binary: true, text: '', bytes: 4 });
  });

  it('flags an oversized side instead of pushing megabytes down the socket', async () => {
    fs.readFile.mockResolvedValue(new Uint8Array(GIT_CONTENT.MAX_BYTES + 1));
    const service = await contentService();
    const payload = await service.content({ root: '/repo', path: 'src/a.ts', staged: false });

    expect(payload.modified).toMatchObject({ tooLarge: true, text: '' });
  });

  it('rejects a path escaping the repository, same boundary as stage/unstage', async () => {
    const service = await contentService();
    await expect(service.content({ root: '/repo', path: '../../etc/passwd', staged: false })).rejects.toThrow(
      /outside the repository/
    );
  });

  it('errors when the file has no change in that group, rather than inventing empty sides', async () => {
    const service = await contentService();
    await expect(service.content({ root: '/repo', path: 'src/a.ts', staged: true })).rejects.toThrow(/no change/);
  });
});

function conflictRepo() {
  return {
    rootUri: { fsPath: '/repo' },
    state: {
      HEAD: { name: 'main' },
      mergeChanges: [{ uri: { fsPath: '/repo/conflict.ts' }, status: 18 }],
      untrackedChanges: [{ uri: { fsPath: '/repo/new.ts' }, status: 7 }],
      workingTreeChanges: [{ uri: { fsPath: '/repo/a.ts' }, status: 5 }],
      indexChanges: [{ uri: { fsPath: '/repo/b.ts' }, status: 1 }],
      onDidChange: () => ({ dispose() {} })
    },
    buffer: async (ref: string, path: string) => new TextEncoder().encode(`${ref}:${path}`),
    add: async () => {},
    revert: async () => {}
  };
}

describe('GitService — merge conflicts and untracked must not be invisible', () => {
  beforeEach(() => resetVscodeMock());

  it('exposes mergeChanges as its own group, so conflicted files are not hidden', async () => {
    state.extension = extensionWith([conflictRepo()]);
    const service = new GitService();
    await service.activate();

    const repo = service.tree().repositories[0];
    expect(repo.merge.map((n) => n.name)).toEqual(['conflict.ts']);
    expect(repo.merge[0].status).toBe(18);
  });

  it('folds untrackedChanges into working, so they show whatever git.untrackedChanges is set to', async () => {
    state.extension = extensionWith([conflictRepo()]);
    const service = new GitService();
    await service.activate();

    expect(service.tree().repositories[0].working.map((n) => n.name).sort()).toEqual(['a.ts', 'new.ts']);
  });

  it('never double-counts a path present in both working and untracked', async () => {
    const repo = conflictRepo();
    repo.state.untrackedChanges = [{ uri: { fsPath: '/repo/a.ts' }, status: 7 }];
    state.extension = extensionWith([repo]);
    const service = new GitService();
    await service.activate();

    expect(service.tree().repositories[0].working.map((n) => n.name)).toEqual(['a.ts']);
  });

  it('tolerates an older API shape with no merge/untracked lists', async () => {
    state.extension = extensionWith([repo('main')]);
    const service = new GitService();
    await service.activate();
    expect(service.tree().repositories[0].merge).toEqual([]);
  });
});

describe('GitService — path containment (the socket is the trust boundary)', () => {
  beforeEach(() => resetVscodeMock());

  async function service() {
    state.extension = extensionWith([conflictRepo()]);
    const svc = new GitService();
    await svc.activate();
    return svc;
  }

  it('rejects a path escaping the repository root', async () => {
    const svc = await service();
    await expect(svc.stage({ root: '/repo', path: '../../other/secret.ts' })).rejects.toThrow(/outside the repository/);
    await expect(svc.unstage({ root: '/repo', path: '../escape.ts' })).rejects.toThrow(/outside the repository/);
  });

  it('rejects the repo root itself, which would unstage the entire index', async () => {
    const svc = await service();
    await expect(svc.unstage({ root: '/repo', path: '.' })).rejects.toThrow(/outside the repository/);
    await expect(svc.unstage({ root: '/repo', path: '' })).rejects.toThrow(/outside the repository/);
  });

  it('still accepts a normal nested path', async () => {
    const svc = await service();
    await expect(svc.stage({ root: '/repo', path: 'src/a.ts' })).resolves.toBeDefined();
  });
});
