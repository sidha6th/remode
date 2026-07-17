import { StyleSheet } from 'react-native';
import { theme } from '../../../../common/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.color.bg
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md
  },
  title: {
    color: theme.color.textPrimary,
    fontSize: theme.font.title
  },
  count: {
    color: theme.color.textSecondary,
    fontSize: theme.font.caption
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
