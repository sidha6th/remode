import { StyleSheet } from 'react-native';
import { theme } from '../../../../../common/theme';

export const styles = StyleSheet.create({
  header: {
    paddingTop: theme.spacing.md,
    backgroundColor: theme.color.bg
  },
  icon: {
    marginRight: theme.spacing.xs
  },
  name: {
    color: theme.color.textPrimary,
    fontWeight: theme.font.weightMedium
  },
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs
  },
  branch: {
    color: theme.color.textMuted,
    fontSize: theme.font.caption
  }
});
