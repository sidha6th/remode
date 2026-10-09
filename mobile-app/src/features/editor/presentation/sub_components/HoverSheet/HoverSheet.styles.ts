import { StyleSheet } from 'react-native';
import { theme } from '../../../../../common/theme';

export const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: theme.color.overlay
  },
  sheet: {
    maxHeight: '60%',
    backgroundColor: theme.color.surface,
    borderTopLeftRadius: theme.radius.lg,
    borderTopRightRadius: theme.radius.lg,
    borderTopWidth: theme.layout.hairline,
    borderColor: theme.color.border
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: theme.spacing.lg,
    paddingRight: theme.spacing.xs,
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: theme.layout.hairline,
    borderBottomColor: theme.color.border
  },
  title: {
    color: theme.color.textSecondary,
    fontSize: theme.font.caption,
    fontWeight: theme.font.weightMedium
  },
  body: {
    padding: theme.spacing.lg
  },
  text: {
    color: theme.color.textPrimary,
    fontFamily: theme.font.mono,
    fontSize: theme.font.monoSize,
    lineHeight: theme.font.monoSize * 1.5
  }
});
