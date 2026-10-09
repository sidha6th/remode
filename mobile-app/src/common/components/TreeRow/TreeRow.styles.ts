import { StyleSheet } from 'react-native';
import { theme } from '../../theme';

export const INDENT = theme.layout.iconSm;
export const INSET = theme.spacing.sm;

export function indentFor(depth: number): number {
  return INSET + depth * INDENT;
}

export function guideLeft(level: number): number {
  return INSET + level * INDENT + INDENT / 2;
}

export const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: theme.layout.controlHeight - theme.spacing.sm,
    paddingRight: theme.spacing.lg
  },
  selected: {
    backgroundColor: theme.color.surfaceAlt
  },
  guide: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: theme.layout.hairline,
    backgroundColor: theme.color.border
  },
  twistie: {
    width: INDENT,
    alignItems: 'center',
    justifyContent: 'center'
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs
  },
  label: {
    flexShrink: 1,
    color: theme.color.textPrimary,
    fontSize: theme.font.body
  },
  description: {
    flex: 1,
    color: theme.color.textMuted,
    fontSize: theme.font.caption
  }
});
