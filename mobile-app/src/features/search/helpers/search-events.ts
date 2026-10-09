import { BRIDGE_COMMANDS, CHANNELS, SEARCH_ACTIONS } from '../../../common/constants/protocol.constants';
import { SearchQuery } from '../../../common/types';
import { BridgeCommand } from '../../connection/types/bridge.types';
import { SearchResultsEvent } from '../../connection/types/socket-event.types';
import { useSearchStore } from '../controllers/search.store';

type Send = (command: BridgeCommand) => void;

export function requestSearch(send: Send, window: string, query: SearchQuery): void {
  useSearchStore.getState().setSearching(window, true);
  send({ type: BRIDGE_COMMANDS.REQUEST, channel: CHANNELS.SEARCH, action: SEARCH_ACTIONS.QUERY, window, payload: query });
}

export function onSearchResults(event: SearchResultsEvent): void {
  useSearchStore.getState().setResults(event.window, event.results);
}
