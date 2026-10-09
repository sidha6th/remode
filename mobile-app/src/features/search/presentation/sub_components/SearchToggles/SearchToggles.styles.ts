import { StyleSheet } from 'react-native';
import { theme } from '../../../../../common/theme';

export const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs
  },
  toggle: {
    minWidth: theme.layout.controlHeight,
    height: theme.layout.controlHeight,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.color.surfaceAlt
  },
  active: {
    backgroundColor: theme.color.accent
  },
  glyph: {
    color: theme.color.textSecondary,
    fontSize: theme.font.body,
    fontWeight: theme.font.weightMedium
  },
  glyphActive: {
    color: theme.color.bg
  }
});
