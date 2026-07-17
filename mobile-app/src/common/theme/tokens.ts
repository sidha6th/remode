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
  warning: '#d8a657'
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
