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
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: theme.layout.hairline,
    borderBottomColor: theme.color.border
  },
  titles: {
    flex: 1
  },
  name: {
    color: theme.color.textPrimary,
    fontSize: theme.font.body,
    fontWeight: theme.font.weightMedium
  },
  path: {
    color: theme.color.textMuted,
    fontSize: theme.font.caption
  },
  badge: {
    color: theme.color.textSecondary,
    fontSize: theme.font.caption,
    borderWidth: theme.layout.hairline,
    borderColor: theme.color.border,
    borderRadius: theme.radius.pill,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs / 2,
    overflow: 'hidden'
  },
  viewport: {
    flex: 1
  },
  webview: {
    flex: 1,
    backgroundColor: theme.color.bg
  },
  notice: {
    color: theme.color.textSecondary,
    fontSize: theme.font.body,
    textAlign: 'center',
    padding: theme.spacing.xl
  }
});
