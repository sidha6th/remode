import { StyleSheet } from 'react-native';
import { theme } from '../../../../../common/theme';

export const styles = StyleSheet.create({
  button: {
    minWidth: theme.layout.keyBarHeight,
    height: theme.layout.controlHeight,
    paddingHorizontal: theme.spacing.md,
    marginRight: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.color.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center'
  },
  buttonActive: {
    backgroundColor: theme.color.accent
  },
  pressed: {
    opacity: 0.6
  },
  label: {
    color: theme.color.textPrimary,
    fontSize: theme.font.body,
    fontFamily: theme.font.mono
  },
  labelActive: {
    color: theme.color.bg,
    fontSize: theme.font.body,
    fontFamily: theme.font.mono
  }
});
