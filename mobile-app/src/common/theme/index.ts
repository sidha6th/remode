import { color, diff, git, search, spacing, radius, font, layout, syntax, terminal } from './tokens';

export const theme = { color, diff, git, search, spacing, radius, font, layout, syntax, terminal } as const;

export type Theme = typeof theme;

export * from './tokens';
