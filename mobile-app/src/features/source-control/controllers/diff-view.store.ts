import { createPersistedStore } from '../../../common/controllers';
import { DIFF_VIEW_MODES, DIFF_VIEW_STORE, DiffViewMode } from '../constants/diff.constants';

export interface DiffViewState {
  mode: DiffViewMode;
  toggleMode(): void;
}

export const useDiffViewStore = createPersistedStore<DiffViewState>(
  (set) => ({
    mode: DIFF_VIEW_MODES.STACKED,

    toggleMode: () =>
      set((state) => ({
        mode: state.mode === DIFF_VIEW_MODES.INLINE ? DIFF_VIEW_MODES.STACKED : DIFF_VIEW_MODES.INLINE
      })),
  }),
  {
    name: DIFF_VIEW_STORE.NAME,
    version: DIFF_VIEW_STORE.VERSION,
    partialize: (state) => ({ mode: state.mode })
  }
);
