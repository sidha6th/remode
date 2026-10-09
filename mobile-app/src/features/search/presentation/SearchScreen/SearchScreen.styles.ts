import { StyleSheet } from 'react-native';
import { theme } from '../../../../common/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.color.bg
  },
  header: {
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
    borderBottomWidth: theme.layout.hairline,
    borderBottomColor: theme.color.border
  },
  notice: {
    color: theme.color.textMuted,
    padding: theme.spacing.lg
  },
  error: {
    color: theme.color.danger,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm
  },
  summary: {
    color: theme.color.textSecondary,
    fontSize: theme.font.caption,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm
  }
});
