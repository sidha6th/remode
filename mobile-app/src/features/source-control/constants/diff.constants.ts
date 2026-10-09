export const DIFF_VIEW_MODES = {
  INLINE: 'inline',
  STACKED: 'stacked'
} as const;

export type DiffViewMode = (typeof DIFF_VIEW_MODES)[keyof typeof DIFF_VIEW_MODES];

export const DIFF_ROOT_SINGLE = 'single';

export const DIFF_COMMANDS = {
  MODE: 'mode',
  UPDATE: 'update'
} as const;

export const DIFF_VIEW_STORE = {
  NAME: 'diff-view',
  VERSION: 2
} as const;

export const DIFF_COLLAPSE = {
  MARGIN: 3,
  MIN_SIZE: 4
} as const;

export const DIFF_NEWLINE = '\n';

export const DIFF_GUTTER_MIN_DIGITS = 2;

export const DIFF_GUTTER_PAD = ' ';

export const DIFF_OVERVIEW = {
  WIDTH: 10,
  MIN_PX: 3
} as const;

export const DIFF_HUNK_MSG = {
  STAGE: 'stageHunk',
  REVERT: 'revertHunk'
} as const;

export type DiffHunkKind = (typeof DIFF_HUNK_MSG)[keyof typeof DIFF_HUNK_MSG];

export const DIFF_HUNK = {
  GUTTER_WIDTH: 30,
  SIZE: 24,
  GAP: 3
} as const;

export const DIFF_HUNK_GLYPH = {
  STAGE: '+',
  REVERT: '↩'
} as const;

export const DIFF_VIEW_MODE_ICONS = {
  [DIFF_VIEW_MODES.INLINE]: 'view-sequential',
  [DIFF_VIEW_MODES.STACKED]: 'view-split-horizontal'
} as const;

export const DIFF_LANGUAGES = {
  javascript: ['js', 'jsx', 'mjs', 'cjs', 'ts', 'tsx', 'mts', 'cts'],
  json: ['json', 'jsonc'],
  html: ['html', 'htm', 'vue', 'svelte'],
  css: ['css', 'scss', 'less'],
  markdown: ['md', 'markdown', 'mdx'],
  python: ['py', 'pyi']
} as const;

export const DIFF_TEXT = {
  binary: 'Binary file — not shown',
  tooLarge: 'File is too large to show',
  identical: 'No changes to show',
  loading: 'Loading diff…',
  staged: 'Staged',
  working: 'Changes',
  viewInline: 'View inline',
  viewStacked: 'View stacked'
} as const;

export const DIFF_REVERT_CONFIRM = {
  title: 'Discard this change?',
  message: 'This reverts the selected lines in your working file. The edit is not committed and cannot be recovered.',
  cancel: 'Cancel',
  confirm: 'Discard'
} as const;
