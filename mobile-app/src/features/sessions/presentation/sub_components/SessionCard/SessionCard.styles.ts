import { StyleSheet } from 'react-native';
import { theme } from '../../../../../common/theme';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.color.surface,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.hairline,
    borderColor: theme.color.border,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    gap: theme.spacing.xs
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm
  },
  dot: {
    width: theme.spacing.sm,
    height: theme.spacing.sm,
    borderRadius: theme.radius.pill
  },
  dotOpen: {
    backgroundColor: theme.color.accent
  },
  name: {
    flex: 1,
    color: theme.color.textPrimary,
    fontSize: theme.font.subtitle
  },
  status: {
    color: theme.color.textSecondary,
    fontSize: theme.font.caption
  },
  path: {
    color: theme.color.textSecondary,
    fontSize: theme.font.caption
  }
});
