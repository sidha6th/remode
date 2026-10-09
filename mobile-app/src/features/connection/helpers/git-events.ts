import { BRIDGE_COMMANDS, CHANNELS, GIT_ACTIONS } from '../../../common/constants/protocol.constants';
import { useGitContentStore } from '../../source-control/controllers/git-content.store';
import { useGitTreeStore } from '../../source-control/controllers/git-tree.store';
import { useSocketManager } from '../controllers/socket-manager.store';
import { BridgeCommand } from '../types/bridge.types';
import { GitContentEvent, GitErrorEvent } from '../types/socket-event.types';

type Send = (command: BridgeCommand) => void;

export function refreshGitTrees(send: Send): void {
  for (const window of useGitTreeStore.getState().trees.keys()) {
    send({ type: BRIDGE_COMMANDS.REQUEST, channel: CHANNELS.GIT, action: GIT_ACTIONS.TREE, window });
  }
}

export function requestGitContent(send: Send, window: string, root: string, path: string, staged: boolean): void {
  send({
    type: BRIDGE_COMMANDS.REQUEST,
    channel: CHANNELS.GIT,
    action: GIT_ACTIONS.CONTENT,
    window,
    payload: { root, path, staged }
  });
}

export function requestGitHunk(
  send: Send,
  window: string,
  root: string,
  action: string,
  path: string,
  content: string
): void {
  send({ type: BRIDGE_COMMANDS.REQUEST, channel: CHANNELS.GIT, action, window, payload: { root, path, content } });
}

export function onGitContent(event: GitContentEvent): void {
  useGitContentStore.getState().setContent(event.window, event.content);
  useGitTreeStore.getState().clearError(event.window);
}

export function onGitError(event: GitErrorEvent): void {
  if (event.window) {
    useGitTreeStore.getState().setError(event.window, event.message);
    return;
  }
  useSocketManager.getState().onError(event.message);
}
