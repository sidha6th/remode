import {
  BRIDGE_COMMANDS,
  CHANNELS,
  FS_ACTIONS,
  FS_CHANGE_KINDS
} from '../../../common/constants/protocol.constants';
import { dirKey, useFilesStore } from '../../files/controllers/files.store';
import { parentDir } from '../../files/helpers/path';
import { BridgeCommand } from '../types/bridge.types';
import { FilesChangedEvent, FilesTreeEvent } from '../types/socket-event.types';

type Send = (command: BridgeCommand) => void;

export function requestFileTree(send: Send, window: string, root?: string): void {
  send({
    type: BRIDGE_COMMANDS.REQUEST,
    channel: CHANNELS.FILESYSTEM,
    action: FS_ACTIONS.TREE,
    window,
    payload: root ? { root } : {}
  });
}

export function requestFileWatch(send: Send, window: string): void {
  send({ type: BRIDGE_COMMANDS.REQUEST, channel: CHANNELS.FILESYSTEM, action: FS_ACTIONS.WATCH, window });
}

export function onFilesTree(event: FilesTreeEvent): void {
  useFilesStore.getState().setDir(event.window, event.tree.dir, event.tree.entries);
}

export function onFilesChanged(event: FilesChangedEvent, send: Send): void {
  if (event.change.kind === FS_CHANGE_KINDS.CHANGED) {
    return;
  }
  const parent = parentDir(event.change.path);
  if (useFilesStore.getState().dirs.has(dirKey(event.window, parent))) {
    requestFileTree(send, event.window, parent);
  }
}
