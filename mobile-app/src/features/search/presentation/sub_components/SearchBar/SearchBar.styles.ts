import { StyleSheet } from 'react-native';
import { theme } from '../../../../../common/theme';

export const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.color.surfaceAlt,
    borderRadius: theme.radius.sm,
    paddingLeft: theme.spacing.md,
    paddingRight: theme.spacing.xs
  },
  input: {
    flex: 1,
    height: theme.layout.controlHeight,
    color: theme.color.textPrimary,
    fontSize: theme.font.body
  }
});
