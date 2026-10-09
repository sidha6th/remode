import { StyleSheet } from 'react-native';
import { theme } from '../../../../../common/theme';

export const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.color.surfaceAlt,
    borderTopWidth: theme.layout.hairline,
    borderTopColor: theme.color.border
  },
  label: {
    color: theme.color.textPrimary,
    fontFamily: theme.font.mono,
    fontSize: theme.font.monoSize
  },
  active: {
    color: theme.color.accent,
    fontFamily: theme.font.mono,
    fontSize: theme.font.caption
  }
});
