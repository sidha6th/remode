import { SOCKET_STATUS } from '../../constants/socket.constants';
import { useConnectionStore } from '../../../../common/controllers';
import { normalizeWsUrl } from '../../../../common/helpers';
import { useSocketManager } from '../../controllers/socket-manager.store';
import { retryInfo } from '../../helpers/retry-info';

export function useConnectionControls() {
  const url = useConnectionStore((state) => state.url);
  const setUrl = useConnectionStore((state) => state.setUrl);
  const status = useSocketManager((state) => state.status);
  const attempt = useSocketManager((state) => state.attempt);
  const nextRetryAt = useSocketManager((state) => state.nextRetryAt);
  const error = useSocketManager((state) => state.error);
  const connect = useSocketManager((state) => state.connect);
  const disconnect = useSocketManager((state) => state.disconnect);
  const retryNow = useSocketManager((state) => state.retryNow);

  const live = status === SOCKET_STATUS.CONNECTED || status === SOCKET_STATUS.CONNECTING || status === SOCKET_STATUS.RECONNECTING;

  return {
    url,
    status,
    info: retryInfo(status, attempt, nextRetryAt),
    error: status === SOCKET_STATUS.CONNECTED ? null : error,
    showRetry: status === SOCKET_STATUS.RECONNECTING || status === SOCKET_STATUS.FAILED,
    primaryLabel: live ? 'Disconnect' : 'Connect',
    onChangeUrl: setUrl,
    onPrimary: () => (live ? disconnect() : connect(normalizeWsUrl(url))),
    onRetry: retryNow
  };
}
