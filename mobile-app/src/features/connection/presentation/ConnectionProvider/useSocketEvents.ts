import { SOCKET_EVENTS } from '../../../../common/constants/protocol.constants';
import { useSessionsStore } from '../../../sessions/controllers/sessions.store';
import { useTerminalsStore } from '../../../sessions/controllers/terminals.store';
import { useGitTreeStore } from '../../../source-control/controllers/git-tree.store';
import { useSocketManager } from '../../controllers/socket-manager.store';
import { onFilesChanged, onFilesTree } from '../../helpers/files-events';
import {
  onEditorCompletions,
  onEditorFormatted,
  onEditorHover,
  onEditorOpened,
  onEditorSaved,
  onEditorSignature,
  onEditorTokens,
  onEditors
} from '../../helpers/editor-events';
import { onGitContent, onGitError } from '../../helpers/git-events';
import { onSearchResults } from '../../../search/helpers/search-events';
import { parseSocketEvent } from '../../helpers/socket-event.parser';
import { SocketEvent } from '../../types/socket-event.types';
import { onCreated, onExit, onReady, onStatus, Send } from './socket-handlers';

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
    case SOCKET_EVENTS.GIT_TREE:
      return useGitTreeStore.getState().setTree(event.window, event.tree);
    case SOCKET_EVENTS.GIT_CONTENT:
      return onGitContent(event);
    case SOCKET_EVENTS.GIT_ERROR:
      return onGitError(event);
    case SOCKET_EVENTS.FILES_TREE:
      return onFilesTree(event);
    case SOCKET_EVENTS.FILES_CHANGED:
      return onFilesChanged(event, send);
    case SOCKET_EVENTS.EDITORS:
      return onEditors(event, send);
    case SOCKET_EVENTS.EDITOR_OPENED:
      return onEditorOpened(event);
    case SOCKET_EVENTS.EDITOR_SAVED:
      return onEditorSaved(event);
    case SOCKET_EVENTS.EDITOR_TOKENS:
      return onEditorTokens(event);
    case SOCKET_EVENTS.EDITOR_FORMATTED:
      return onEditorFormatted(event);
    case SOCKET_EVENTS.EDITOR_HOVER:
      return onEditorHover(event);
    case SOCKET_EVENTS.EDITOR_COMPLETIONS:
      return onEditorCompletions(event);
    case SOCKET_EVENTS.EDITOR_SIGNATURE:
      return onEditorSignature(event);
    case SOCKET_EVENTS.SEARCH_RESULTS:
      return onSearchResults(event);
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
