export const GIT_EXTENSION_ID = 'vscode.git';

export const GIT_ACTIONS = {
  STATUS: 'status',
  TREE: 'tree',
  CONTENT: 'content',
  STAGE: 'stage',
  UNSTAGE: 'unstage',
  STAGE_ALL: 'stageAll',
  UNSTAGE_ALL: 'unstageAll',
  STAGE_HUNK: 'stageHunk',
  REVERT_HUNK: 'revertHunk'
} as const;

export const GIT_INDEX = {
  DEFAULT_MODE: '100644'
} as const;

export const GIT_HUNK_ERRORS = {
  MISSING: 'hunk request requires a file path and content',
  NO_GIT: 'git binary is unavailable'
} as const;

export const GIT_EVENTS = {
  STATUS: 'status',
  TREE: 'tree',
  CONTENT: 'content'
} as const;

export const GIT_REFS = {
  HEAD: 'HEAD',
  INDEX: ''
} as const;

export const GIT_STATUS = {
  INDEX_MODIFIED: 0,
  INDEX_ADDED: 1,
  INDEX_DELETED: 2,
  INDEX_RENAMED: 3,
  INDEX_COPIED: 4,
  MODIFIED: 5,
  DELETED: 6,
  UNTRACKED: 7,
  IGNORED: 8,
  INTENT_TO_ADD: 9,
  INTENT_TO_RENAME: 10,
  TYPE_CHANGED: 11,
  ADDED_BY_US: 12,
  ADDED_BY_THEM: 13,
  DELETED_BY_US: 14,
  DELETED_BY_THEM: 15,
  BOTH_ADDED: 16,
  BOTH_DELETED: 17,
  BOTH_MODIFIED: 18
} as const;

export const STAGED_WITHOUT_ORIGINAL: ReadonlySet<number> = new Set<number>([
  GIT_STATUS.INDEX_ADDED,
  GIT_STATUS.INTENT_TO_ADD
]);

export const STAGED_WITHOUT_MODIFIED: ReadonlySet<number> = new Set<number>([GIT_STATUS.INDEX_DELETED]);

export const WORKING_WITHOUT_ORIGINAL: ReadonlySet<number> = new Set<number>([
  GIT_STATUS.UNTRACKED,
  GIT_STATUS.IGNORED,
  GIT_STATUS.INTENT_TO_ADD,
  GIT_STATUS.BOTH_ADDED,
  GIT_STATUS.ADDED_BY_US,
  GIT_STATUS.ADDED_BY_THEM
]);

export const WORKING_WITHOUT_MODIFIED: ReadonlySet<number> = new Set<number>([
  GIT_STATUS.DELETED,
  GIT_STATUS.BOTH_DELETED
]);

export const GIT_CONTENT = {
  MAX_BYTES: 2_000_000,
  SNIFF_BYTES: 8_000
} as const;

export const GIT_CONTENT_ERRORS = {
  MISSING_PATH: 'content request requires a file path',
  NOT_CHANGED: 'file has no change in this group'
} as const;

export const GIT_GROUPS = {
  MERGE: 'merge',
  STAGED: 'staged',
  WORKING: 'working'
} as const;

export type GitGroup = (typeof GIT_GROUPS)[keyof typeof GIT_GROUPS];

export const GIT_REPO_KINDS = {
  REPOSITORY: 'repository',
  WORKTREE: 'worktree',
  SUBMODULE: 'submodule'
} as const;

export type GitRepoKind = (typeof GIT_REPO_KINDS)[keyof typeof GIT_REPO_KINDS];

export const GIT_NODE_TYPES = {
  DIR: 'dir',
  FILE: 'file'
} as const;

export const GIT_STAGE_ERRORS = {
  MISSING_PATH: 'stage/unstage requires a file path',
  NO_REPOSITORY: 'no git repository in this window',
  OUTSIDE_REPOSITORY: 'path resolves outside the repository'
} as const;

export const PATH_SEP = '/';

export const DETACHED_HEAD = 'detached';
