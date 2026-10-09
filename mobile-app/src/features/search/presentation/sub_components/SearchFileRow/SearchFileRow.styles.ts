import { StyleSheet } from 'react-native';
import { theme } from '../../../../../common/theme';

export const styles = StyleSheet.create({
  header: {
    backgroundColor: theme.color.bg
  },
  name: {
    color: theme.color.textPrimary,
    fontWeight: theme.font.weightMedium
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
