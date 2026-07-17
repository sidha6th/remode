import { beforeEach, describe, expect, it } from 'vitest';
import { GitService } from '../../src/features/git/git.service';
import { state, resetVscodeMock } from '../mocks/vscode';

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
  const api = { repositories: repos, onDidOpenRepository: () => ({ dispose() {} }) };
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
