import { CHANNELS, SERVER_FRAME, SOCKET_EVENTS } from '../../../common/constants/protocol.constants';
import { SOCKET_FALLBACK_ERROR } from '../constants/socket.constants';
import { isSessionsUrl, isTerminalsUrl, windowFromTerminalsUrl } from '../../../common/helpers';
import { SocketEvent } from '../types/socket-event.types';
import { fsEvent } from './fs-event.parser';
import { gitEvent } from './git-event.parser';
import { editorEvent } from './editor-event.parser';
import { searchEvent } from './search-event.parser';
import {
  Json,
  createStatus,
  isRecord,
  isTerminalSummary,
  isWindowPresence,
  listOf,
  text
} from './socket-event.guards';

function resourceEvent(frame: Json): SocketEvent | null {
  const url = text(frame.event);
  if (!url) {
    return null;
  }
  if (isSessionsUrl(url)) {
    return { type: SOCKET_EVENTS.SESSIONS, url, sessions: listOf(frame.payload, isWindowPresence) };
  }
  if (isTerminalsUrl(url)) {
    return {
      type: SOCKET_EVENTS.TERMINALS,
      url,
      window: windowFromTerminalsUrl(url),
      terminals: listOf(frame.payload, isTerminalSummary)
    };
  }
  return null;
}

function createdEvent(frame: Json): SocketEvent | null {
  const status = createStatus(frame.status);
  if (!status) {
    return null;
  }
  const terminal = frame.terminal;
  return {
    type: SOCKET_EVENTS.CREATED,
    status,
    terminal: isTerminalSummary(terminal) ? terminal : null,
    error: text(frame.error),
    retryable: frame.retryable !== false,
    window: text(frame.window)
  };
}

function exitEvent(frame: Json): SocketEvent | null {
  const terminalId = text(frame.sessionId);
  return terminalId ? { type: SOCKET_EVENTS.EXIT, terminalId, window: text(frame.window) } : null;
}

export function parseSocketEvent(raw: string): SocketEvent | null {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(data)) {
    return null;
  }
  switch (data.type) {
    case SOCKET_EVENTS.READY:
      return { type: SOCKET_EVENTS.READY };
    case SOCKET_EVENTS.STATUS:
      return { type: SOCKET_EVENTS.STATUS, connected: data.connected === true };
    case SOCKET_EVENTS.ERROR:
      return { type: SOCKET_EVENTS.ERROR, message: text(data.message) ?? SOCKET_FALLBACK_ERROR };
    case SOCKET_EVENTS.CREATED:
      return createdEvent(data);
    case SOCKET_EVENTS.EXIT:
      return exitEvent(data);
    case SERVER_FRAME.TYPE:
      if (data.channel === CHANNELS.RESOURCE) {
        return resourceEvent(data);
      }
      if (data.channel === CHANNELS.GIT) {
        return gitEvent(data);
      }
      if (data.channel === CHANNELS.EDITOR) {
        return editorEvent(data);
      }
      if (data.channel === CHANNELS.SEARCH) {
        return searchEvent(data);
      }
      return data.channel === CHANNELS.FILESYSTEM ? fsEvent(data) : null;
    default:
      return null;
  }
}
