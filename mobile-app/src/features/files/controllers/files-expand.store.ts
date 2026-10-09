import { createStore } from '../../../common/controllers';

export interface FilesExpandState {
  expanded: Record<string, boolean>;
  toggle(key: string): void;
}

export const useFilesExpand = createStore<FilesExpandState>((set) => ({
  expanded: {},

  toggle: (key) =>
    set((state) => ({ expanded: { ...state.expanded, [key]: !state.expanded[key] } }))
}));
