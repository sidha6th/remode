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

export interface GitChange {
  uri: { fsPath: string };
  status: number;
}

export interface GitRepositoryState {
  workingTreeChanges: GitChange[];
  indexChanges: GitChange[];
  HEAD?: { name?: string };
  onDidChange(listener: () => void): { dispose(): void };
}

export interface GitRepository {
  rootUri: { fsPath: string };
  state: GitRepositoryState;
}

export interface GitApi {
  repositories: GitRepository[];
  onDidOpenRepository(listener: (repo: GitRepository) => void): { dispose(): void };
}

export interface GitExtension {
  getAPI(version: 1): GitApi;
}
