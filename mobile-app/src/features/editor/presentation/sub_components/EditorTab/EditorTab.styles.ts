import { StyleSheet } from 'react-native';
import { theme } from '../../../../../common/theme';

export const styles = StyleSheet.create({
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: theme.spacing.md,
    paddingRight: theme.spacing.xs,
    borderRightWidth: theme.layout.hairline,
    borderRightColor: theme.color.border,
    backgroundColor: theme.color.surface,
    maxWidth: theme.layout.tabMaxWidth
  },
  active: {
    backgroundColor: theme.color.bg
  },
  name: {
    color: theme.color.textMuted,
    fontSize: theme.font.caption,
    maxWidth: theme.layout.tabMaxWidth - theme.spacing.xxl
  },
  nameActive: {
    color: theme.color.textPrimary
  }
});
