import { StyleSheet } from 'react-native';
import { theme } from '../../../../common/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.color.bg
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md
  },
  title: {
    flex: 1,
    color: theme.color.textPrimary,
    fontSize: theme.font.title
  },
  new: {
    color: theme.color.accent,
    fontSize: theme.font.body
  },
  list: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
    gap: theme.spacing.sm
  },
  empty: {
    color: theme.color.textMuted,
    fontSize: theme.font.body,
    textAlign: 'center',
    paddingVertical: theme.spacing.xxl
  }
});
