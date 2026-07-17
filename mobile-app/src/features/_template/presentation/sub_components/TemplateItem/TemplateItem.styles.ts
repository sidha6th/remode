import { StyleSheet } from 'react-native';
import { theme } from '../../../../../common/theme';

export const styles = StyleSheet.create({
  container: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderBottomWidth: theme.layout.hairline,
    borderBottomColor: theme.color.border
  },
  label: {
    color: theme.color.textPrimary,
    fontSize: theme.font.body
  },
  labelMuted: {
    color: theme.color.textMuted,
    fontSize: theme.font.body
  }
});
