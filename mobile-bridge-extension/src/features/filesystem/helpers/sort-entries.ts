import { FILE_NODE_TYPES } from '../constants/filesystem.constants';
import { FileNode } from '../types/filesystem.types';

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

function compareNames(a: string, b: string): number {
  const result = collator.compare(a, b);
  if (result === 0 && a !== b) {
    return a < b ? -1 : 1;
  }
  return result;
}

export function sortEntries(entries: FileNode[]): FileNode[] {
  return [...entries].sort((a, b) => {
    const aDir = a.type === FILE_NODE_TYPES.DIRECTORY;
    const bDir = b.type === FILE_NODE_TYPES.DIRECTORY;
    if (aDir !== bDir) {
      return aDir ? -1 : 1;
    }
    return compareNames(a.name, b.name);
  });
}
