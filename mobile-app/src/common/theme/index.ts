import { color, spacing, radius, font, layout, terminal } from './tokens';

export const theme = { color, spacing, radius, font, layout, terminal } as const;

export type Theme = typeof theme;

export * from './tokens';
