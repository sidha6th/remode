import { useConnectionStore } from '../../../../common/controllers';
import { normalizeWsUrl, sessionTerminalsUrl, sessionsUrl } from '../../../../common/helpers';
import { BRIDGE_COMMANDS, CHANNELS, TERMINAL_STATUS } from '../../../../common/constants/protocol.constants';
import { navigationRef } from '../../../../navigation/navigation-ref';
import { TERMINAL_ROUTES } from '../../../../navigation/routes';
import { useTerminalsStore } from '../../../sessions/controllers/terminals.store';
import { useSocketManager } from '../../controllers/socket-manager.store';
import { useTerminalSlot } from '../../controllers/terminal-slot.store';
import { promptCreateFailed } from '../../helpers/create-prompt';
import { refreshGitTrees } from '../../helpers/git-events';
import { refreshEditors } from '../../helpers/editor-events';
import { BridgeCommand } from '../../types/bridge.types';
import { StatusEvent, TerminalCreatedEvent, TerminalExitEvent } from '../../types/socket-event.types';

export type Send = (command: BridgeCommand) => void;

export function onReady(send: Send): void {
  const socket = useSocketManager.getState();
  socket.bind(send);
  socket.connect(normalizeWsUrl(useConnectionStore.getState().url));
}

export function onStatus(event: StatusEvent, send: Send): void {
  const socket = useSocketManager.getState();
  if (!event.connected) {
    socket.onClose();
    return;
  }
  socket.onOpen();
  send({ type: BRIDGE_COMMANDS.REQUEST, channel: CHANNELS.RESOURCE, action: sessionsUrl() });
  refreshGitTrees(send);
  refreshEditors(send);
}

export function onCreated(event: TerminalCreatedEvent, send: Send): void {
  if (event.status === TERMINAL_STATUS.FAILED) {
    promptCreateFailed(event.error, event.retryable, () =>
      send({ type: BRIDGE_COMMANDS.CREATE, window: event.window ?? undefined })
    );
    return;
  }
  if (event.terminal && event.window) {
    useTerminalsStore.getState().upsertIn(sessionTerminalsUrl(event.window), event.terminal);
  }
}

export function onExit(event: TerminalExitEvent): void {
  if (event.window) {
    useTerminalsStore.getState().removeFrom(sessionTerminalsUrl(event.window), event.terminalId);
  }
  const slot = useTerminalSlot.getState();
  if (slot.terminalId === event.terminalId) {
    slot.close();
    if (navigationRef.isReady() && navigationRef.getCurrentRoute()?.name === TERMINAL_ROUTES.VIEW) {
      navigationRef.goBack();
    }
  }
}
