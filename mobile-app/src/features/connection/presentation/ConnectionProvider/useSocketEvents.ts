import { useConnectionStore } from '../../../../common/controllers';
import { normalizeWsUrl, sessionTerminalsUrl, sessionsUrl } from '../../../../common/helpers';
import { BRIDGE_COMMANDS, CHANNELS, SOCKET_EVENTS, TERMINAL_STATUS } from '../../../../common/constants/protocol.constants';
import { useSessionsStore } from '../../../sessions/controllers/sessions.store';
import { useTerminalsStore } from '../../../sessions/controllers/terminals.store';
import { useSocketManager } from '../../controllers/socket-manager.store';
import { useTerminalSlot } from '../../controllers/terminal-slot.store';
import { promptCreateFailed } from '../../helpers/create-prompt';
import { parseSocketEvent } from '../../helpers/socket-event.parser';
import { BridgeCommand } from '../../types/bridge.types';
import {
  SocketEvent,
  StatusEvent,
  TerminalCreatedEvent,
  TerminalExitEvent
} from '../../types/socket-event.types';

type Send = (command: BridgeCommand) => void;

function onReady(send: Send): void {
  const socket = useSocketManager.getState();
  socket.bind(send);
  socket.connect(normalizeWsUrl(useConnectionStore.getState().url));
}

function onStatus(event: StatusEvent, send: Send): void {
  const socket = useSocketManager.getState();
  if (!event.connected) {
    socket.onClose();
    return;
  }
  socket.onOpen();
  send({ type: BRIDGE_COMMANDS.REQUEST, channel: CHANNELS.RESOURCE, action: sessionsUrl() });
}

function onCreated(event: TerminalCreatedEvent, send: Send): void {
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

function onExit(event: TerminalExitEvent): void {
  if (event.window) {
    useTerminalsStore.getState().removeFrom(sessionTerminalsUrl(event.window), event.terminalId);
  }
  const slot = useTerminalSlot.getState();
  if (slot.terminalId === event.terminalId) {
    slot.close();
  }
}

function dispatch(event: SocketEvent, send: Send): void {
  switch (event.type) {
    case SOCKET_EVENTS.READY:
      return onReady(send);
    case SOCKET_EVENTS.STATUS:
      return onStatus(event, send);
    case SOCKET_EVENTS.ERROR:
      return useSocketManager.getState().onError(event.message);
    case SOCKET_EVENTS.SESSIONS:
      return useSessionsStore.getState().setFor(event.url, event.sessions);
    case SOCKET_EVENTS.TERMINALS:
      return useTerminalsStore.getState().setFor(event.url, event.terminals);
    case SOCKET_EVENTS.CREATED:
      return onCreated(event, send);
    case SOCKET_EVENTS.EXIT:
      return onExit(event);
  }
}

export function useSocketEvents(send: Send): (raw: string) => void {
  return (raw) => {
    const event = parseSocketEvent(raw);
    if (event) {
      dispatch(event, send);
    }
  };
}
