import { createStore } from '../../../common/controllers';
import { FileNode } from '../../../common/types';
import { PATH_SEP } from '../../../common/constants/protocol.constants';

export interface FilesState {
  dirs: Map<string, FileNode[]>;
  setDir(window: string, dir: string, entries: FileNode[]): void;
}

export function dirKey(window: string, dir: string): string {
  return `${window}${PATH_SEP}${dir}`;
}

export const useFilesStore = createStore<FilesState>((set) => ({
  dirs: new Map<string, FileNode[]>(),

  setDir: (window, dir, entries) =>
    set((state) => ({ dirs: new Map(state.dirs).set(dirKey(window, dir), entries) }))
}));
