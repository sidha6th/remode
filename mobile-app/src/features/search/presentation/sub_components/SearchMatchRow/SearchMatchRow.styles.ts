import { StyleSheet } from 'react-native';
import { theme } from '../../../../../common/theme';

export const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.xs,
    paddingLeft: theme.spacing.xl,
    paddingRight: theme.spacing.md,
    gap: theme.spacing.md
  },
  line: {
    color: theme.color.textMuted,
    fontFamily: theme.font.mono,
    fontSize: theme.font.caption,
    minWidth: theme.layout.iconLg,
    textAlign: 'right'
  },
  text: {
    flex: 1,
    color: theme.color.textSecondary,
    fontFamily: theme.font.mono,
    fontSize: theme.font.monoSize
  },
  match: {
    color: theme.color.textPrimary,
    backgroundColor: theme.search.match,
    fontWeight: theme.font.weightMedium
  }
});
