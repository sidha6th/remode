import * as vscode from 'vscode';
import { BaseService } from '../../common/core';
import { DETACHED_HEAD, GIT_EXTENSION_ID } from './constants/git.constants';
import { GitApi, GitExtension, GitRepository, GitStatusPayload, RepositoryStatus } from './types/git.types';

export class GitService extends BaseService {
  private api: GitApi | undefined;

  async activate(): Promise<GitApi | undefined> {
    const extension = vscode.extensions.getExtension<GitExtension>(GIT_EXTENSION_ID);
    if (!extension) {
      this.logger.warn('Git extension not found');
      return undefined;
    }
    const exported = extension.isActive ? extension.exports : await extension.activate();
    this.api = exported.getAPI(1);
    return this.api;
  }

  status(): GitStatusPayload {
    if (!this.api) {
      return { available: false, repositories: [] };
    }
    return { available: true, repositories: this.api.repositories.map((repo) => this.toStatus(repo)) };
  }

  private toStatus(repo: GitRepository): RepositoryStatus {
    return {
      root: repo.rootUri.fsPath,
      branch: repo.state.HEAD?.name ?? DETACHED_HEAD,
      working: repo.state.workingTreeChanges.map((change) => ({
        path: change.uri.fsPath,
        status: change.status
      })),
      staged: repo.state.indexChanges.map((change) => ({
        path: change.uri.fsPath,
        status: change.status
      }))
    };
  }
}
