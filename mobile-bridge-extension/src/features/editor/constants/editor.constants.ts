export const EDITOR_ACTIONS = {
  LIST: 'list',
  OPEN: 'open',
  CLOSE: 'close',
  FOCUS: 'focus',
  SAVE: 'save',
  TOKENS: 'tokens',
  FORMAT: 'format',
  HOVER: 'hover',
  COMPLETIONS: 'completions',
  SIGNATURE: 'signature'
} as const;

export const EDITOR_EVENTS = {
  EDITORS: 'editors',
  OPENED: 'opened',
  SAVED: 'saved',
  TOKENS: 'tokens',
  FORMATTED: 'formatted',
  HOVER: 'hover',
  COMPLETIONS: 'completions',
  SIGNATURE: 'signature'
} as const;

export const EDITOR_COMMANDS = {
  SEMANTIC_TOKENS: 'vscode.provideDocumentSemanticTokens',
  SEMANTIC_LEGEND: 'vscode.provideDocumentSemanticTokensLegend',
  FORMAT: 'vscode.executeFormatDocumentProvider',
  HOVER: 'vscode.executeHoverProvider',
  COMPLETIONS: 'vscode.executeCompletionItemProvider',
  SIGNATURE: 'vscode.executeSignatureHelpProvider'
} as const;

export const EDITOR_COMPLETION = {
  MAX_ITEMS: 200
} as const;

export const EDITOR_CONFIG = {
  SECTION: 'editor',
  TAB_SIZE: 'tabSize',
  INSERT_SPACES: 'insertSpaces',
  DEFAULT_TAB_SIZE: 4
} as const;

export const EDITOR_LIMITS = {
  SNIFF_BYTES: 8000,
  MAX_BYTES: 10 * 1024 * 1024
} as const;

export const EDITOR_ERRORS = {
  MISSING_PATH: 'editor action requires a path',
  MISSING_CONTENT: 'save requires content'
} as const;
