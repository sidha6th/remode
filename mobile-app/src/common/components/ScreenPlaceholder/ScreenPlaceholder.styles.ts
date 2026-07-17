import { StyleSheet } from 'react-native';
import { theme } from '../../theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.color.bg
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm
  },
  title: {
    color: theme.color.textPrimary,
    fontSize: theme.font.title,
    fontWeight: theme.font.weightMedium
  },
  subtitle: {
    color: theme.color.textSecondary,
    fontSize: theme.font.body
  }
});
