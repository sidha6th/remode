import type { StdioOptions } from 'child_process';

export const SEARCH_ACTIONS = {
  QUERY: 'query'
} as const;

export const SEARCH_EVENTS = {
  RESULTS: 'results'
} as const;

export const RG_FLAGS = {
  JSON: '--json',
  SMART_CASE: '--smart-case',
  CASE_SENSITIVE: '--case-sensitive',
  WORD: '--word-regexp',
  FIXED_STRINGS: '--fixed-strings',
  PATTERN: '-e'
} as const;

export const RG_SEARCH_PATH = '.';

export const RG_STDIO: StdioOptions = ['ignore', 'pipe', 'pipe'];

export const RG_EVENTS = {
  BEGIN: 'begin',
  MATCH: 'match',
  END: 'end',
  SUMMARY: 'summary'
} as const;

export const SEARCH_LIMITS = {
  MAX_MATCHES: 5000,
  MAX_PER_FILE: 1000
} as const;

export const SEARCH_ERRORS = {
  NO_RIPGREP: 'search engine (ripgrep) not found in this VS Code',
  NO_WORKSPACE: 'no folder is open in this window'
} as const;

export const RIPGREP_BINARY = {
  UNIX: 'rg',
  WINDOWS: 'rg.exe'
} as const;

export const RIPGREP_DIRS = {
  UNPACKED: 'node_modules.asar.unpacked',
  PACKED: 'node_modules',
  PLAIN: '@vscode/ripgrep',
  UNIVERSAL: '@vscode/ripgrep-universal',
  BIN: 'bin'
} as const;

export const PLATFORMS = {
  WINDOWS: 'win32'
} as const;

export const NEWLINE = '\n';

export const PATH_SEP = '/';

export const WINDOWS_SEP = '\\';

export const RG_PATH_PREFIX = './';
