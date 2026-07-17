import { SOCKET_EVENTS } from '../../../common/constants/protocol.constants';
import { TerminalCreateStatus, TerminalSummary, WindowPresence } from '../../../common/types';

export interface ReadyEvent {
  type: typeof SOCKET_EVENTS.READY;
}

export interface StatusEvent {
  type: typeof SOCKET_EVENTS.STATUS;
  connected: boolean;
}

export interface ErrorEvent {
  type: typeof SOCKET_EVENTS.ERROR;
  message: string;
}

export interface SessionsEvent {
  type: typeof SOCKET_EVENTS.SESSIONS;
  url: string;
  sessions: WindowPresence[];
}

export interface TerminalsEvent {
  type: typeof SOCKET_EVENTS.TERMINALS;
  url: string;
  window: string | null;
  terminals: TerminalSummary[];
}

export interface TerminalCreatedEvent {
  type: typeof SOCKET_EVENTS.CREATED;
  status: TerminalCreateStatus;
  terminal: TerminalSummary | null;
  error: string | null;
  retryable: boolean;
  window: string | null;
}

export interface TerminalExitEvent {
  type: typeof SOCKET_EVENTS.EXIT;
  terminalId: string;
  window: string | null;
}

export type SocketEvent =
  | ReadyEvent
  | StatusEvent
  | ErrorEvent
  | SessionsEvent
  | TerminalsEvent
  | TerminalCreatedEvent
  | TerminalExitEvent;
