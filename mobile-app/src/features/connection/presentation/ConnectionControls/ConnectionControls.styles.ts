import { SOCKET_STATUS } from '../../constants/socket.constants';
import { StyleSheet } from 'react-native';
import { theme } from '../../../../common/theme';
import { SocketStatus } from '../../constants/socket.constants';

export const placeholderColor = theme.color.textMuted;

export const styles = StyleSheet.create({
  bar: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.sm,
    gap: theme.spacing.xs
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm
  },
  dot: {
    width: theme.spacing.sm,
    height: theme.spacing.sm,
    borderRadius: theme.radius.pill
  },
  connected: { backgroundColor: theme.color.accent },
  connecting: { backgroundColor: theme.color.warning },
  disconnected: { backgroundColor: theme.color.textMuted },
  failed: { backgroundColor: theme.color.danger },
  url: {
    flex: 1,
    height: theme.layout.controlHeight,
    color: theme.color.textPrimary,
    fontSize: theme.font.body,
    backgroundColor: theme.color.surface,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.hairline,
    borderColor: theme.color.border,
    paddingHorizontal: theme.spacing.md
  },
  action: {
    paddingHorizontal: theme.spacing.md,
    height: theme.layout.controlHeight,
    justifyContent: 'center',
    borderRadius: theme.radius.md,
    backgroundColor: theme.color.surfaceAlt
  },
  actionLabel: {
    color: theme.color.textPrimary,
    fontSize: theme.font.body
  },
  info: {
    flex: 1,
    color: theme.color.textSecondary,
    fontSize: theme.font.caption
  },
  retry: {
    color: theme.color.accent,
    fontSize: theme.font.caption
  },
  error: {
    color: theme.color.danger,
    fontSize: theme.font.caption
  }
});

export function dotStyleFor(status: SocketStatus) {
  if (status === SOCKET_STATUS.CONNECTED) {
    return styles.connected;
  }
  if (status === SOCKET_STATUS.CONNECTING || status === SOCKET_STATUS.RECONNECTING) {
    return styles.connecting;
  }
  if (status === SOCKET_STATUS.FAILED) {
    return styles.failed;
  }
  return styles.disconnected;
}
