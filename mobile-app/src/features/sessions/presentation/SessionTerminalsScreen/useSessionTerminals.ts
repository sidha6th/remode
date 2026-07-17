import { useEffect } from 'react';
import { useConnection } from '../../../connection/context/connection.context';
import { useTerminalsStore } from '../../controllers/terminals.store';
import { useTerminalSlot } from '../../../connection/controllers/terminal-slot.store';
import { EMPTY_RESOURCE } from '../../../../common/controllers';
import { BRIDGE_COMMANDS, CHANNELS } from '../../../../common/constants/protocol.constants';
import { resourceKey, sessionTerminalsUrl } from '../../../../common/helpers';

export function useSessionTerminals(sessionId: string) {
  const { send } = useConnection();
  const url = resourceKey(sessionTerminalsUrl(sessionId));
  const terminals = useTerminalsStore((state) => state.data.get(url) ?? EMPTY_RESOURCE);
  const openTerminal = useTerminalSlot((state) => state.openTerminal);

  useEffect(() => {
    send({ type: BRIDGE_COMMANDS.REQUEST, channel: CHANNELS.RESOURCE, action: url, window: sessionId });
  }, [send, url, sessionId]);

  return {
    terminals,
    open: (terminalId: string) => {
      send({ type: BRIDGE_COMMANDS.SWITCH, sessionId: terminalId, window: sessionId });
      openTerminal(sessionId, terminalId);
    },
    onNew: () => send({ type: BRIDGE_COMMANDS.CREATE, window: sessionId })
  };
}
