import { FS_EVENTS, SOCKET_EVENTS } from '../../../common/constants/protocol.constants';
import { SocketEvent } from '../types/socket-event.types';
import { isFileChangePayload, isFileTreePayload } from './fs.guards';
import { Json, text } from './socket-event.guards';

export function fsEvent(frame: Json): SocketEvent | null {
  const window = text(frame.window);
  if (!window) {
    return null;
  }
  if (frame.event === FS_EVENTS.TREE && isFileTreePayload(frame.payload)) {
    return { type: SOCKET_EVENTS.FILES_TREE, window, tree: frame.payload };
  }
  if (frame.event === FS_EVENTS.CHANGED && isFileChangePayload(frame.payload)) {
    return { type: SOCKET_EVENTS.FILES_CHANGED, window, change: frame.payload };
  }
  return null;
}
