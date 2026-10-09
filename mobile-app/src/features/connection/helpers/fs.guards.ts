import { FILE_NODE_TYPES } from '../../../common/constants/protocol.constants';
import { FileChangePayload, FileNode, FileTreePayload } from '../../../common/types';
import { isRecord } from './socket-event.guards';

function isFileNodeType(value: unknown): value is FileNode['type'] {
  return value === FILE_NODE_TYPES.FILE || value === FILE_NODE_TYPES.DIRECTORY;
}

function isFileNode(value: unknown): value is FileNode {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    typeof value.path === 'string' &&
    isFileNodeType(value.type)
  );
}

export function isFileTreePayload(value: unknown): value is FileTreePayload {
  return (
    isRecord(value) &&
    typeof value.dir === 'string' &&
    Array.isArray(value.entries) &&
    value.entries.every(isFileNode)
  );
}

export function isFileChangePayload(value: unknown): value is FileChangePayload {
  return isRecord(value) && typeof value.path === 'string' && typeof value.kind === 'string';
}
