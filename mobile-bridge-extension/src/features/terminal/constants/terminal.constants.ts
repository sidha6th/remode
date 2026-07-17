import * as os from 'os';

export const DEFAULT_TERMINAL = {
  SHELL: os.platform() === 'win32' ? 'powershell.exe' : process.env.SHELL || '/bin/bash',
  COLS: 80,
  ROWS: 24,
  NAME: 'terminal',
  TERM: 'xterm-256color',
  SCROLLBACK: 1000,
  SNAPSHOT_LINES: 200
} as const;

export const TERMINAL_ACTIONS = {
  CREATE: 'create',
  INPUT: 'input',
  RESIZE: 'resize',
  KILL: 'kill',
  LIST: 'list',
  ATTACH: 'attach'
} as const;

export const TERMINAL_EVENTS = {
  CREATED: 'created',
  DATA: 'data',
  EXIT: 'exit',
  KILLED: 'killed',
  LIST: 'list'
} as const;

export const TERMINAL_STATUS = {
  SUCCESS: 'success',
  FAILED: 'failed'
} as const;

export const SPAWN_HELPER = {
  BINARY: 'spawn-helper',
  EXEC_BITS: 0o111
} as const;
