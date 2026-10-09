import { StyleSheet } from 'react-native';
import { theme } from '../../../../../common/theme';

export const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    borderWidth: theme.layout.hairline,
    borderColor: theme.color.danger,
    backgroundColor: theme.color.surface
  },
  message: {
    flex: 1,
    color: theme.color.textPrimary,
    fontSize: theme.font.caption
  },
  retry: {
    color: theme.color.accent,
    fontSize: theme.font.caption,
    fontWeight: theme.font.weightMedium
  }
});
