export const SEARCH_STORE = {
  NAME: 'search'
} as const;

export const SEARCH_COLLAPSE_STORE = {
  NAME: 'search-collapse',
  VERSION: 1
} as const;

export const SEARCH_TOGGLES = {
  CASE: 'case',
  WORD: 'word',
  REGEX: 'regex'
} as const;

export type SearchToggle = (typeof SEARCH_TOGGLES)[keyof typeof SEARCH_TOGGLES];

export const SEARCH_TOGGLE_GLYPHS = {
  case: 'Aa',
  word: 'ab',
  regex: '.*'
} as const;

export const SEARCH_TOGGLE_LABELS = {
  case: 'Match case',
  word: 'Match whole word',
  regex: 'Use regular expression'
} as const;

export const SEARCH_TEXT = {
  placeholder: 'Search',
  prompt: 'Search across the workspace.',
  empty: 'No results found.',
  searching: 'Searching…',
  cappedNote: 'Showing the first results — narrow the query for more.',
  summaryOne: 'result in',
  summaryMany: 'results in',
  fileOne: 'file',
  fileMany: 'files',
  clear: 'Clear search'
} as const;

export const SEARCH_ICONS = {
  collapsed: 'chevron-right',
  expanded: 'chevron-down',
  clear: 'close'
} as const;
