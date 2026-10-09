import { createPersistedStore } from '../../../common/controllers';
import { SELECTED_FILE_STORE } from '../constants/git-changes.constants';

export interface SelectedFile {
  root: string;
  path: string;
}

export interface SelectedFileState {
  selected: Record<string, SelectedFile>;
  select(window: string, root: string, path: string): void;
}

export const useSelectedFile = createPersistedStore<SelectedFileState>(
  (set) => ({
    selected: {},
    select: (window, root, path) => set((state) => ({ selected: { ...state.selected, [window]: { root, path } } }))
  }),
  {
    name: SELECTED_FILE_STORE.NAME,
    version: SELECTED_FILE_STORE.VERSION,
    partialize: (state) => ({ selected: state.selected })
  }
);
