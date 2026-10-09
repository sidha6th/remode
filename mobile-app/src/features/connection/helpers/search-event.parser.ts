import { SEARCH_EVENTS, SOCKET_EVENTS } from '../../../common/constants/protocol.constants';
import { SocketEvent } from '../types/socket-event.types';
import { isSearchResultsPayload } from './search.guards';
import { Json, text } from './socket-event.guards';

export function searchEvent(frame: Json): SocketEvent | null {
  const window = text(frame.window);
  if (!window || frame.event !== SEARCH_EVENTS.RESULTS || !isSearchResultsPayload(frame.payload)) {
    return null;
  }
  return { type: SOCKET_EVENTS.SEARCH_RESULTS, window, results: frame.payload };
}
