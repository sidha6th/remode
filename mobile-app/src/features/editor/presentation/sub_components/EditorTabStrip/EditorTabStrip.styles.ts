import { StyleSheet } from 'react-native';
import { theme } from '../../../../../common/theme';

export const styles = StyleSheet.create({
  strip: {
    flex: 1
  },
  content: {
    alignItems: 'stretch'
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.md
  },
  emptyText: {
    color: theme.color.textMuted,
    fontSize: theme.font.caption
  }
});
