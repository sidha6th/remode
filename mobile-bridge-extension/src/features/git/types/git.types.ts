import { GIT_NODE_TYPES, GitGroup, GitRepoKind } from '../constants/git.constants';

export interface GitChangeInfo {
  path: string;
  status: number;
}

export interface RepositoryStatus {
  root: string;
  branch: string;
  working: GitChangeInfo[];
  staged: GitChangeInfo[];
}

export interface GitStatusPayload {
  available: boolean;
  repositories: RepositoryStatus[];
}

export interface GitFileChange {
  path: string;
  status: number;
  staged: boolean;
}

export type GitNodeType = (typeof GIT_NODE_TYPES)[keyof typeof GIT_NODE_TYPES];

export interface GitTreeNode {
  name: string;
  path: string;
  type: GitNodeType;
  status?: number;
  staged?: boolean;
  children?: GitTreeNode[];
}

export interface GitRepoTree {
  root: string;
  name: string;
  description: string;
  branch: string;
  kind: GitRepoKind;
  merge: GitTreeNode[];
  staged: GitTreeNode[];
  working: GitTreeNode[];
}

export interface GitTreePayload {
  available: boolean;
  repositories: GitRepoTree[];
}

export interface GitContentRequest {
  root: string;
  path: string;
  staged: boolean;
}

export interface GitFileSide {
  text: string;
  bytes: number;
  binary: boolean;
  tooLarge: boolean;
}

export interface GitContentPayload {
  root: string;
  path: string;
  staged: boolean;
  status: number;
  original: GitFileSide;
  modified: GitFileSide;
}

export interface GitChange {
  uri: { fsPath: string };
  originalUri?: { fsPath: string };
  status: number;
}

export interface GitRepositoryState {
  mergeChanges: GitChange[];
  untrackedChanges: GitChange[];
  workingTreeChanges: GitChange[];
  indexChanges: GitChange[];
  HEAD?: { name?: string };
  onDidChange(listener: () => void): { dispose(): void };
}

export interface GitStageRequest {
  root: string;
  path: string;
}

export interface GitStageAllRequest {
  root: string;
  group?: GitGroup;
}

export interface GitRepository {
  rootUri: { fsPath: string };
  kind?: GitRepoKind;
  state: GitRepositoryState;
  buffer(ref: string, path: string): Promise<Uint8Array>;
  add(paths: string[]): Promise<void>;
  revert(paths: string[]): Promise<void>;
  status(): Promise<void>;
}

export interface GitHunkRequest {
  root: string;
  path: string;
  content: string;
}

export interface GitApi {
  git: { path: string };
  repositories: GitRepository[];
  onDidOpenRepository(listener: (repo: GitRepository) => void): { dispose(): void };
  onDidCloseRepository(listener: (repo: GitRepository) => void): { dispose(): void };
}

export interface GitExtension {
  getAPI(version: 1): GitApi;
}
