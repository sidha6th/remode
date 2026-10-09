import { StyleSheet } from 'react-native';
import { theme } from '../../../../../common/theme';

export const styles = StyleSheet.create({
  dirName: {
    color: theme.color.textSecondary
  },
  struck: {
    textDecorationLine: 'line-through'
  },
  letter: {
    width: theme.layout.iconSm,
    textAlign: 'center',
    fontSize: theme.font.caption,
    fontWeight: theme.font.weightMedium
  },
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs
  }
});
