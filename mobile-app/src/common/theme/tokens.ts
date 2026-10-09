export const color = {
  bg: '#0e0e10',
  surface: '#17171a',
  surfaceAlt: '#1f1f24',
  border: '#2a2a30',
  textPrimary: '#ededf0',
  textSecondary: '#a0a0a8',
  textMuted: '#6c6c74',
  accent: '#4ec9b0',
  danger: '#e05561',
  warning: '#d8a657',
  overlay: '#00000099'
} as const;

export const git = {
  added: '#81b88b',
  modified: '#e2c08d',
  deleted: '#c74e39',
  renamed: '#73c991',
  untracked: '#73c991',
  ignored: '#8c8c8c',
  conflicting: '#e4676b',
  stageModified: '#e2c08d',
  stageDeleted: '#c74e39',
  submodule: '#8db9e2'
} as const;

export const syntax = {
  keyword: '#569cd6',
  comment: '#6a9955',
  string: '#ce9178',
  number: '#b5cea8',
  type: '#4ec9b0',
  property: '#9cdcfe',
  operator: '#d4d4d4',
  regexp: '#d16969',
  heading: '#569cd6',
  link: '#ce9178',
  function: '#dcdcaa'
} as const;

export const diff = {
  insertedLine: '#2ea0434d',
  removedLine: '#f8514940',
  insertedText: '#2ea04380',
  removedText: '#f8514980',
  unchangedCode: '#74747429',
  diagonalFill: '#cccccc33',
  gutterInserted: '#2ea043',
  gutterRemoved: '#f85149'
} as const;

export const search = {
  match: '#ea5c0055'
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  pill: 999
} as const;

export const font = {
  caption: 12,
  body: 15,
  subtitle: 17,
  title: 22,
  weightRegular: '400',
  weightMedium: '500',
  mono: 'Menlo, Monaco, "Courier New", monospace',
  monoSize: 13
} as const;

export const layout = {
  hairline: 1,
  iconSm: 16,
  iconMd: 20,
  iconLg: 24,
  controlHeight: 40,
  keyBarHeight: 44,
  tabHeight: 40,
  tabMaxWidth: 160,
  fieldMinWidth: 96
} as const;

export const terminal = {
  background: '#0e0e10',
  foreground: '#ededf0',
  cursor: '#4ec9b0',
  selection: '#33445a'
} as const;
