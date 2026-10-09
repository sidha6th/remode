import { StyleSheet } from 'react-native';
import { theme } from '../../theme';

export const styles = StyleSheet.create({
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.sm
  },
  label: {
    color: theme.color.textMuted,
    fontSize: theme.font.caption,
    fontWeight: theme.font.weightMedium
  },
  labelActive: {
    color: theme.color.accent
  }
});
