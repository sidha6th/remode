import { StyleSheet } from 'react-native';
import { theme } from '../../../../../common/theme';

export const styles = StyleSheet.create({
  bar: {
    flexGrow: 0,
    backgroundColor: theme.color.surface,
    borderTopWidth: theme.layout.hairline,
    borderTopColor: theme.color.border
  },
  content: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    alignItems: 'center'
  }
});
