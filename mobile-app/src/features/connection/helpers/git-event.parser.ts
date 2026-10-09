import { GIT_EVENTS, SOCKET_EVENTS } from '../../../common/constants/protocol.constants';
import { SOCKET_FALLBACK_ERROR } from '../constants/socket.constants';
import { SocketEvent } from '../types/socket-event.types';
import { isGitContentPayload, isGitTreePayload } from './git.guards';
import { Json, text } from './socket-event.guards';

export function gitEvent(frame: Json): SocketEvent | null {
  const window = text(frame.window);
  if (frame.event === GIT_EVENTS.ERROR) {
    return {
      type: SOCKET_EVENTS.GIT_ERROR,
      window,
      message: text(frame.error) ?? SOCKET_FALLBACK_ERROR
    };
  }
  if (!window) {
    return null;
  }
  if (frame.event === GIT_EVENTS.CONTENT && isGitContentPayload(frame.payload)) {
    return { type: SOCKET_EVENTS.GIT_CONTENT, window, content: frame.payload };
  }
  if (frame.event !== GIT_EVENTS.TREE || !isGitTreePayload(frame.payload)) {
    return null;
  }
  return { type: SOCKET_EVENTS.GIT_TREE, window, tree: frame.payload };
}
