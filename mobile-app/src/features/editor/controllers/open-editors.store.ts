import { createStore } from '../../../common/controllers';
import { EditorSummary } from '../../../common/types';

export interface OpenEditorsState {
  editors: Map<string, EditorSummary[]>;
  setFor(window: string, editors: EditorSummary[]): void;
}

export const useOpenEditors = createStore<OpenEditorsState>((set) => ({
  editors: new Map<string, EditorSummary[]>(),

  setFor: (window, editors) =>
    set((state) => ({ editors: new Map(state.editors).set(window, editors) }))
}));
