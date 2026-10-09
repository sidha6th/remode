import { flattenTree } from '../../../common/helpers/flatten-tree';
import { FILE_NODE_TYPES } from '../../../common/constants/protocol.constants';
import { FileNode } from '../../../common/types';
import { FlatRow, TreeSource } from '../../../common/types/tree.types';
import { dirKey } from '../controllers/files.store';

export type FileFlatRow = FlatRow<FileNode>;

function filesSource(window: string, dirs: Map<string, FileNode[]>): TreeSource<FileNode> {
  return {
    getKey: (node) => dirKey(window, node.path),
    getLabel: (node) => node.name,
    getChildren: (node) =>
      node.type === FILE_NODE_TYPES.DIRECTORY ? dirs.get(dirKey(window, node.path)) : undefined,
    isBranch: (node) => node.type === FILE_NODE_TYPES.DIRECTORY
  };
}

export function toFileRows(
  window: string,
  dirs: Map<string, FileNode[]>,
  root: string,
  isCollapsed: (key: string) => boolean
): FileFlatRow[] {
  const roots = dirs.get(dirKey(window, root)) ?? [];
  return flattenTree(roots, filesSource(window, dirs), { isCollapsed });
}
