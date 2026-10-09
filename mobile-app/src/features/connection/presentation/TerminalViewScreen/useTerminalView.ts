import { useState } from 'react';
import { BRIDGE_COMMANDS } from '../../../../common/constants/protocol.constants';
import { useConnection } from '../../context/connection.context';
import { useTerminalSlot } from '../../controllers/terminal-slot.store';
import { useTerminalsStore } from '../../../sessions/controllers/terminals.store';
import { EMPTY_RESOURCE } from '../../../../common/controllers';
import { sessionTerminalsUrl } from '../../../../common/helpers';
import { Rect } from '../../types/connection.types';
import { TERMINAL_VIEW_TEXT } from '../../constants/socket.constants';

export function useTerminalView() {
  const { send } = useConnection();
  const close = useTerminalSlot((state) => state.close);
  const setVisible = useTerminalSlot((state) => state.setVisible);
  const setRect = useTerminalSlot((state) => state.setRect);
  const terminalId = useTerminalSlot((state) => state.terminalId);
  const sessionId = useTerminalSlot((state) => state.sessionId);
  const terminals = useTerminalsStore((state) =>
    sessionId ? state.data.get(sessionTerminalsUrl(sessionId)) ?? EMPTY_RESOURCE : EMPTY_RESOURCE
  );
  const [ctrlArmed, setCtrlArmed] = useState(false);

  const active = terminals.find((item) => item.id === terminalId);

  return {
    alive: terminalId !== null,
    title: active?.name ?? TERMINAL_VIEW_TEXT.fallbackTitle,
    ctrlArmed,
    onKey: (sequence: string) => {
      setCtrlArmed(false);
      send({ type: BRIDGE_COMMANDS.INPUT, data: sequence });
    },
    onCtrl: () => {
      setCtrlArmed((armed) => !armed);
      send({ type: BRIDGE_COMMANDS.CTRL });
    },
    onViewportMeasured: (rect: Rect) => {
      setRect(rect);
      send({ type: BRIDGE_COMMANDS.FIT });
    },
    show: () => setVisible(true),
    hide: () => setVisible(false),
    teardown: () => {
      send({ type: BRIDGE_COMMANDS.DETACH });
      close();
    }
  };
}
