import { SOCKET_STATUS } from '../../../connection/constants/socket.constants';
import { useSessionsStore } from '../../controllers/sessions.store';
import { useSocketManager } from '../../../connection/controllers/socket-manager.store';
import { EMPTY_RESOURCE } from '../../../../common/controllers';
import { sessionsUrl } from '../../../../common/helpers';

export function useSessionsScreen() {
  const sessions = useSessionsStore((state) => state.data.get(sessionsUrl()) ?? EMPTY_RESOURCE);
  const connected = useSocketManager((state) => state.status === SOCKET_STATUS.CONNECTED);

  return { sessions, connected };
}
