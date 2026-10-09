import * as vscode from 'vscode';
import * as path from 'path';
import { BaseService } from '../../common/core';
import {
  DETACHED_HEAD,
  GIT_CONTENT_ERRORS,
  GIT_EXTENSION_ID,
  GIT_GROUPS,
  GIT_INDEX,
  GIT_REFS,
  GIT_REPO_KINDS,
  GIT_STAGE_ERRORS,
  PATH_SEP,
  STAGED_WITHOUT_MODIFIED,
  STAGED_WITHOUT_ORIGINAL,
  WORKING_WITHOUT_MODIFIED,
  WORKING_WITHOUT_ORIGINAL
} from './constants/git.constants';
import { ABSENT_SIDE, buildChangeForest, repoLabels, RepoLabel, runGit, toFileSide } from './helpers';
import {
  GitApi,
  GitChange,
  GitContentPayload,
  GitContentRequest,
  GitExtension,
  GitFileChange,
  GitFileSide,
  GitHunkRequest,
  GitRepoTree,
  GitRepository,
  GitStageAllRequest,
  GitStageRequest,
  GitStatusPayload,
  GitTreePayload,
  RepositoryStatus
} from './types/git.types';

export class GitService extends BaseService {
  private api: GitApi | undefined;
  private gitPath = 'git';

  async activate(): Promise<GitApi | undefined> {
    const extension = vscode.extensions.getExtension<GitExtension>(GIT_EXTENSION_ID);
    if (!extension) {
      this.logger.warn('Git extension not found');
      return undefined;
    }
    const exported = extension.isActive ? extension.exports : await extension.activate();
    this.api = exported.getAPI(1);
    this.gitPath = this.api.git?.path ?? 'git';
    return this.api;
  }

  async stageHunk(request: GitHunkRequest): Promise<GitContentPayload> {
    const repo = this.require(request.root);
    const relative = this.relative(repo.rootUri.fsPath, this.resolveInside(repo, request.path));
    const root = repo.rootUri.fsPath;
    const sha = (
      await runGit(this.gitPath, root, ['hash-object', '-w', '--path', relative, '--stdin'], request.content)
    ).trim();
    const mode = await this.indexMode(root, relative);
    await runGit(this.gitPath, root, ['update-index', '--cacheinfo', `${mode},${sha},${relative}`]);
    await repo.status();
    return this.workingContent(repo, request);
  }

  async revertHunk(request: GitHunkRequest): Promise<GitContentPayload> {
    const repo = this.require(request.root);
    const absolute = this.resolveInside(repo, request.path);
    await vscode.workspace.fs.writeFile(vscode.Uri.file(absolute), new TextEncoder().encode(request.content));
    await repo.status();
    return this.workingContent(repo, request);
  }

  private async workingContent(repo: GitRepository, request: GitHunkRequest): Promise<GitContentPayload> {
    const absolute = this.resolveInside(repo, request.path);
    const change = this.findChange(repo, absolute, false);
    if (change) {
      return this.content({ root: request.root, path: request.path, staged: false });
    }
    const side = await this.fromDisk(absolute);
    return { root: request.root, path: request.path, staged: false, status: 0, original: side, modified: side };
  }

  private async indexMode(root: string, relative: string): Promise<string> {
    const line = (await runGit(this.gitPath, root, ['ls-files', '--stage', '--', relative])).trim();
    const mode = line.split(/\s+/)[0];
    return /^\d{6}$/.test(mode) ? mode : GIT_INDEX.DEFAULT_MODE;
  }

  status(): GitStatusPayload {
    if (!this.api) {
      return { available: false, repositories: [] };
    }
    return { available: true, repositories: this.api.repositories.map((repo) => this.toStatus(repo)) };
  }

  tree(): GitTreePayload {
    if (!this.api) {
      return { available: false, repositories: [] };
    }
    const repos = this.api.repositories;
    const labels = repoLabels(
      repos.map((repo) => repo.rootUri.fsPath),
      (dir) => vscode.workspace.asRelativePath(dir)
    );
    return { available: true, repositories: repos.map((repo) => this.toTree(repo, labels)) };
  }

  private toTree(repo: GitRepository, labels: Map<string, RepoLabel>): GitRepoTree {
    const root = repo.rootUri.fsPath;
    const label = labels.get(root) ?? { name: path.basename(root), description: '' };
    return {
      root,
      name: label.name,
      description: label.description,
      branch: repo.state.HEAD?.name ?? DETACHED_HEAD,
      kind: repo.kind ?? GIT_REPO_KINDS.REPOSITORY,
      merge: buildChangeForest(this.changes(repo, repo.state.mergeChanges ?? [], false)),
      staged: buildChangeForest(this.changes(repo, repo.state.indexChanges, true)),
      working: buildChangeForest(this.changes(repo, this.workingChanges(repo), false))
    };
  }

  private workingChanges(repo: GitRepository): GitChange[] {
    const byPath = new Map<string, GitChange>();
    for (const change of [...repo.state.workingTreeChanges, ...(repo.state.untrackedChanges ?? [])]) {
      byPath.set(change.uri.fsPath, change);
    }
    return [...byPath.values()];
  }

  async stage(request: GitStageRequest): Promise<GitTreePayload> {
    const repo = this.require(request.root);
    await repo.add([this.resolveInside(repo, request.path)]);
    return this.tree();
  }

  async unstage(request: GitStageRequest): Promise<GitTreePayload> {
    const repo = this.require(request.root);
    await repo.revert([this.resolveInside(repo, request.path)]);
    return this.tree();
  }

  async stageAll(request: GitStageAllRequest): Promise<GitTreePayload> {
    const repo = this.require(request.root);
    const changes =
      request.group === GIT_GROUPS.MERGE ? repo.state.mergeChanges ?? [] : this.workingChanges(repo);
    await this.apply(changes, (paths) => repo.add(paths));
    return this.tree();
  }

  async unstageAll(request: GitStageAllRequest): Promise<GitTreePayload> {
    const repo = this.require(request.root);
    await this.apply(repo.state.indexChanges, (paths) => repo.revert(paths));
    return this.tree();
  }

  private async apply(changes: GitChange[], run: (paths: string[]) => Promise<void>): Promise<void> {
    const paths = changes.map((change) => change.uri.fsPath);
    if (paths.length > 0) {
      await run(paths);
    }
  }

  private require(root: string): GitRepository {
    const repo = this.repo(root);
    if (!repo) {
      throw new Error(GIT_STAGE_ERRORS.NO_REPOSITORY);
    }
    return repo;
  }

  private resolveInside(repo: GitRepository, relative: string): string {
    const root = path.resolve(repo.rootUri.fsPath);
    const resolved = path.resolve(root, relative);
    if (resolved !== root && !resolved.startsWith(root + path.sep)) {
      throw new Error(GIT_STAGE_ERRORS.OUTSIDE_REPOSITORY);
    }
    if (resolved === root) {
      throw new Error(GIT_STAGE_ERRORS.OUTSIDE_REPOSITORY);
    }
    return resolved;
  }

  async content(request: GitContentRequest): Promise<GitContentPayload> {
    const repo = this.require(request.root);
    const absolute = this.resolveInside(repo, request.path);
    const change = this.findChange(repo, absolute, request.staged);
    if (!change) {
      throw new Error(GIT_CONTENT_ERRORS.NOT_CHANGED);
    }
    return {
      root: request.root,
      path: request.path,
      staged: request.staged,
      status: change.status,
      original: await this.originalSide(repo, change, absolute, request.staged),
      modified: await this.modifiedSide(repo, change.status, absolute, request.staged)
    };
  }

  private findChange(repo: GitRepository, absolute: string, staged: boolean): GitChange | undefined {
    const group = staged ? repo.state.indexChanges : this.workingChanges(repo);
    const byPath = new Map<string, GitChange>(group.map((change) => [change.uri.fsPath, change]));
    return byPath.get(absolute);
  }

  private async originalSide(
    repo: GitRepository,
    change: GitChange,
    absolute: string,
    staged: boolean
  ): Promise<GitFileSide> {
    const absent = staged ? STAGED_WITHOUT_ORIGINAL : WORKING_WITHOUT_ORIGINAL;
    if (absent.has(change.status)) {
      return ABSENT_SIDE;
    }
    const ref = staged ? GIT_REFS.HEAD : GIT_REFS.INDEX;
    return this.fromGit(repo, ref, change.originalUri?.fsPath ?? absolute);
  }

  private async modifiedSide(
    repo: GitRepository,
    status: number,
    absolute: string,
    staged: boolean
  ): Promise<GitFileSide> {
    const absent = staged ? STAGED_WITHOUT_MODIFIED : WORKING_WITHOUT_MODIFIED;
    if (absent.has(status)) {
      return ABSENT_SIDE;
    }
    return staged ? this.fromGit(repo, GIT_REFS.INDEX, absolute) : this.fromDisk(absolute);
  }

  private async fromGit(repo: GitRepository, ref: string, absolute: string): Promise<GitFileSide> {
    return toFileSide(await repo.buffer(ref, absolute));
  }

  private async fromDisk(absolute: string): Promise<GitFileSide> {
    return toFileSide(await vscode.workspace.fs.readFile(vscode.Uri.file(absolute)));
  }

  private repo(root: string): GitRepository | undefined {
    if (!this.api) {
      return undefined;
    }
    return this.api.repositories.find((repo) => repo.rootUri.fsPath === root);
  }

  private changes(repo: GitRepository, list: GitChange[], staged: boolean): GitFileChange[] {
    return list.map((change) => ({
      path: this.relative(repo.rootUri.fsPath, change.uri.fsPath),
      status: change.status,
      staged
    }));
  }

  private relative(root: string, fsPath: string): string {
    return path.relative(root, fsPath).split(path.sep).join(PATH_SEP);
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
