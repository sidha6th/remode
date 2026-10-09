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
    paddingVertical: theme.spacing.md,
    gap: theme.spacing.md
  },
  title: {
    color: theme.color.textPrimary,
    fontSize: theme.font.title
  },
  branch: {
    color: theme.color.accent,
    fontSize: theme.font.caption
  },
  list: {
    paddingBottom: theme.spacing.xl
  },
  empty: {
    color: theme.color.textMuted,
    fontSize: theme.font.body,
    textAlign: 'center',
    paddingVertical: theme.spacing.xxl
  }
});
