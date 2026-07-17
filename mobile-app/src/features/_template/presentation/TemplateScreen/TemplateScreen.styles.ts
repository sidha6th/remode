import { StyleSheet } from 'react-native';
import { theme } from '../../../../common/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.color.bg
  },
  list: {
    paddingVertical: theme.spacing.md
  }
});
