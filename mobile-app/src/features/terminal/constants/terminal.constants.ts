export const KEY_KINDS = {
  CTRL: 'ctrl',
  KEY: 'key'
} as const;

export const TERMINAL_STORE = {
  NAME: 'terminal'
} as const;

export const TERMINAL_DEFAULTS = {
  COLS: 80,
  ROWS: 24
} as const;

const ESC = String.fromCharCode(27);

export const KEY_SEQUENCES = {
  ESC,
  TAB: '\t',
  UP: ESC + '[A',
  DOWN: ESC + '[B',
  RIGHT: ESC + '[C',
  LEFT: ESC + '[D',
  PIPE: '|',
  SLASH: '/'
};

export interface KeyBarKey {
  id: string;
  label: string;
  kind: 'seq' | 'ctrl';
  value: string;
}

export const KEY_BAR: KeyBarKey[] = [
  { id: 'esc', label: 'esc', kind: 'seq', value: KEY_SEQUENCES.ESC },
  { id: 'ctrl', label: 'ctrl', kind: 'ctrl', value: '' },
  { id: 'tab', label: 'tab', kind: 'seq', value: KEY_SEQUENCES.TAB },
  { id: 'left', label: '←', kind: 'seq', value: KEY_SEQUENCES.LEFT },
  { id: 'up', label: '↑', kind: 'seq', value: KEY_SEQUENCES.UP },
  { id: 'down', label: '↓', kind: 'seq', value: KEY_SEQUENCES.DOWN },
  { id: 'right', label: '→', kind: 'seq', value: KEY_SEQUENCES.RIGHT },
  { id: 'pipe', label: '|', kind: 'seq', value: KEY_SEQUENCES.PIPE },
  { id: 'slash', label: '/', kind: 'seq', value: KEY_SEQUENCES.SLASH }
];
