import { StyleSheet } from 'react-native';
import { theme } from '../../../../common/theme';

export const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: theme.color.bg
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
  }
});
