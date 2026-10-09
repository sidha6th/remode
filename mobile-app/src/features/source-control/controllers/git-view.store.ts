import { createPersistedStore } from '../../../common/controllers';
import { GIT_VIEW_MODES, GIT_VIEW_STORE, GitViewMode } from '../constants/git-changes.constants';

export interface GitViewState {
  mode: GitViewMode;
  toggleMode(): void;
}

export const useGitViewStore = createPersistedStore<GitViewState>(
  (set) => ({
    mode: GIT_VIEW_MODES.LIST,

    toggleMode: () =>
      set((state) => ({
        mode: state.mode === GIT_VIEW_MODES.LIST ? GIT_VIEW_MODES.TREE : GIT_VIEW_MODES.LIST
      }))
  }),
  {
    name: GIT_VIEW_STORE.NAME,
    version: GIT_VIEW_STORE.VERSION,
    partialize: (state) => ({ mode: state.mode })
  }
);
