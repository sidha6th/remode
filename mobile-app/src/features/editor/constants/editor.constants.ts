import { theme } from '../../../common/theme';

export const EDITOR_CMD = {
  LOAD: 'load',
  REQUEST_TEXT: 'requestText',
  TOKENS: 'tokens',
  COMPLETIONS_RESULT: 'completionsResult',
  REVEAL: 'reveal',
  HIGHLIGHTS: 'highlights'
} as const;

export const EDITOR_TOKEN_COLORS: Record<string, string> = {
  namespace: theme.syntax.type,
  type: theme.syntax.type,
  class: theme.syntax.type,
  enum: theme.syntax.type,
  interface: theme.syntax.type,
  struct: theme.syntax.type,
  typeParameter: theme.syntax.type,
  parameter: theme.syntax.property,
  variable: theme.syntax.property,
  property: theme.syntax.property,
  enumMember: theme.syntax.property,
  event: theme.syntax.function,
  function: theme.syntax.function,
  method: theme.syntax.function,
  macro: theme.syntax.function,
  decorator: theme.syntax.function,
  keyword: theme.syntax.keyword,
  modifier: theme.syntax.keyword,
  comment: theme.syntax.comment,
  string: theme.syntax.string,
  number: theme.syntax.number,
  regexp: theme.syntax.regexp,
  operator: theme.syntax.operator
};

export const EDITOR_MSG = {
  READY: 'ready',
  DIRTY: 'dirty',
  TEXT: 'text',
  HOVER: 'hover',
  COMPLETIONS: 'completions',
  SIGNATURE: 'signature',
  SIGNATURE_CLEAR: 'signatureClear'
} as const;

export const EDITOR_INTENT = {
  SAVE: 'save',
  SWITCH: 'switch',
  CLOSE: 'close',
  FORMAT: 'format'
} as const;

export type EditorIntent = (typeof EDITOR_INTENT)[keyof typeof EDITOR_INTENT];

export const EDITOR_TAB_ICONS = {
  CLOSE: 'close',
  DIRTY: 'circle',
  CLOSE_LABEL: 'Close file',
  DIRTY_LABEL: 'Unsaved — close file'
} as const;

export const EDITOR_ICONS = {
  SAVE: 'content-save-outline',
  FORMAT: 'auto-fix',
  CLOSE_SHEET: 'close'
} as const;

export const EDITOR_LANGUAGES: Record<string, string> = {
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  jsx: 'jsx',
  ts: 'typescript',
  mts: 'typescript',
  cts: 'typescript',
  tsx: 'tsx',
  json: 'json',
  jsonc: 'json',
  html: 'html',
  htm: 'html',
  vue: 'html',
  svelte: 'html',
  css: 'css',
  scss: 'css',
  less: 'css',
  sass: 'css',
  md: 'markdown',
  markdown: 'markdown',
  mdx: 'markdown',
  py: 'python',
  pyi: 'python',
  c: 'cpp',
  h: 'cpp',
  cc: 'cpp',
  cpp: 'cpp',
  cxx: 'cpp',
  hpp: 'cpp',
  hh: 'cpp',
  rs: 'rust',
  java: 'java',
  php: 'php',
  sql: 'sql',
  xml: 'xml',
  svg: 'xml',
  plist: 'xml',
  xaml: 'xml',
  yaml: 'yaml',
  yml: 'yaml',
  go: 'go',
  sh: 'shell',
  bash: 'shell',
  zsh: 'shell',
  fish: 'shell',
  rb: 'ruby',
  gemfile: 'ruby',
  rake: 'ruby',
  toml: 'toml',
  dockerfile: 'dockerfile',
  ini: 'properties',
  cfg: 'properties',
  conf: 'properties',
  env: 'properties',
  properties: 'properties',
  swift: 'swift',
  lua: 'lua',
  pl: 'perl',
  pm: 'perl',
  r: 'r',
  kt: 'kotlin',
  kts: 'kotlin',
  scala: 'scala',
  sbt: 'scala',
  cs: 'csharp',
  m: 'objectivec',
  mm: 'objectivec',
  dart: 'dart'
};

export const EDITOR_TEXT = {
  none: 'No file open',
  binary: 'Binary file — cannot edit',
  tooLarge: 'File too large to edit',
  loading: 'Opening…',
  save: 'Save',
  format: 'Format document',
  hoverTitle: 'Quick info',
  noHover: 'No information available',
  closeSheet: 'Close',
  unsavedTitle: 'Unsaved changes',
  unsavedPrefix: 'Save changes to ',
  saveAction: 'Save',
  discardAction: "Don't Save",
  cancelAction: 'Cancel'
} as const;
