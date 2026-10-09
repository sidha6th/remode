import { StyleSheet } from 'react-native';
import { theme } from '../../../../../common/theme';

export const styles = StyleSheet.create({
  header: {
    paddingTop: theme.spacing.md,
    backgroundColor: theme.color.bg
  },
  title: {
    color: theme.color.textSecondary,
    fontWeight: theme.font.weightMedium
  },
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs
  },
  badge: {
    minWidth: theme.layout.iconMd,
    paddingHorizontal: theme.spacing.xs,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.surfaceAlt,
    alignItems: 'center'
  },
  badgeText: {
    color: theme.color.textSecondary,
    fontSize: theme.font.caption,
    fontWeight: theme.font.weightMedium
  }
});
