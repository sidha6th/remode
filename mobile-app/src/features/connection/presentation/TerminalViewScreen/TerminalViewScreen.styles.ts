import { StyleSheet } from 'react-native';
import { theme } from '../../../../common/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.color.bg
  },
  avoider: {
    flex: 1
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    height: theme.layout.controlHeight,
    paddingHorizontal: theme.spacing.md,
    borderBottomWidth: theme.layout.hairline,
    borderBottomColor: theme.color.border
  },
  back: {
    color: theme.color.accent,
    fontSize: theme.font.body,
    width: theme.layout.tabMaxWidth / 3
  },
  title: {
    flex: 1,
    textAlign: 'center',
    color: theme.color.textPrimary,
    fontSize: theme.font.subtitle
  },
  spacer: {
    width: theme.layout.tabMaxWidth / 3
  },
  viewport: {
    flex: 1
  },
  exited: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.md
  },
  exitedText: {
    color: theme.color.textSecondary,
    fontSize: theme.font.body
  }
});
