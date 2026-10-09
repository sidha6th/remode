export const GIT_SECTIONS = {
  MERGE: 'merge',
  STAGED: 'staged',
  WORKING: 'working'
} as const;

export type GitSectionId = (typeof GIT_SECTIONS)[keyof typeof GIT_SECTIONS];

export const GIT_VIEW_MODES = {
  LIST: 'list',
  TREE: 'tree'
} as const;

export type GitViewMode = (typeof GIT_VIEW_MODES)[keyof typeof GIT_VIEW_MODES];

export const GIT_VIEW_STORE = {
  NAME: 'git-view',
  VERSION: 1
} as const;

export const SCM_COLLAPSE_STORE = {
  NAME: 'scm-collapse',
  VERSION: 1
} as const;

export const SELECTED_FILE_STORE = {
  NAME: 'scm-selected-file',
  VERSION: 2
} as const;

export const GIT_VIEW_MODE_ICONS = {
  [GIT_VIEW_MODES.LIST]: 'format-list-bulleted',
  [GIT_VIEW_MODES.TREE]: 'file-tree'
} as const;


export const GIT_TREE_LAYOUT = {
  SECTION_CHILD_DEPTH: 1
} as const;

export const GIT_REPO_ICONS = {
  repository: 'source-repository',
  worktree: 'source-repository',
  submodule: 'archive'
} as const;

export const GIT_ERROR_ICON = 'alert-circle-outline';

export const GIT_ACTION_ICONS = {
  STAGE: 'plus',
  UNSTAGE: 'minus'
} as const;

export const GIT_CHANGES_TEXT = {
  title: 'Source Control',
  stage: 'Stage Changes',
  unstage: 'Unstage Changes',
  stageAll: 'Stage All Changes',
  unstageAll: 'Unstage All Changes',
  mergeHeader: 'Merge Changes',
  stagedHeader: 'Staged Changes',
  workingHeader: 'Changes',
  unavailable: 'Git is not available in this window.',
  retry: 'Retry',
  viewAsList: 'View as List',
  viewAsTree: 'View as Tree'
} as const;

export const SCM_SECTION_KINDS = {
  REPO: 'repo',
  GROUP: 'group'
} as const;

export type ScmSectionKind = (typeof SCM_SECTION_KINDS)[keyof typeof SCM_SECTION_KINDS];

export const GIT_GROUP_SPECS = [
  { id: GIT_SECTIONS.MERGE, title: GIT_CHANGES_TEXT.mergeHeader, staged: false, hideWhenEmpty: true },
  { id: GIT_SECTIONS.STAGED, title: GIT_CHANGES_TEXT.stagedHeader, staged: true, hideWhenEmpty: true },
  { id: GIT_SECTIONS.WORKING, title: GIT_CHANGES_TEXT.workingHeader, staged: false, hideWhenEmpty: false }
] as const;
