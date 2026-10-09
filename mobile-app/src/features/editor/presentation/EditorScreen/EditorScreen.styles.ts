import { StyleSheet } from 'react-native';
import { theme } from '../../../../common/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.color.bg
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    height: theme.layout.controlHeight,
    borderBottomWidth: theme.layout.hairline,
    borderBottomColor: theme.color.border,
    backgroundColor: theme.color.surface
  },
  save: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xs
  },
  body: {
    flex: 1
  },
  webview: {
    flex: 1,
    backgroundColor: theme.color.bg
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.color.bg
  },
  notice: {
    color: theme.color.textMuted,
    fontSize: theme.font.body
  }
});
