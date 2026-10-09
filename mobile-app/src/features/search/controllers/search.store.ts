import { createStore } from '../../../common/controllers';
import { SearchResultsPayload } from '../../../common/types';

export interface SearchState {
  results: Map<string, SearchResultsPayload>;
  searching: Map<string, boolean>;
  setResults(window: string, results: SearchResultsPayload): void;
  setSearching(window: string, searching: boolean): void;
}

export const useSearchStore = createStore<SearchState>((set) => ({
  results: new Map<string, SearchResultsPayload>(),
  searching: new Map<string, boolean>(),

  setResults: (window, results) =>
    set((state) => ({
      results: new Map(state.results).set(window, results),
      searching: new Map(state.searching).set(window, false)
    })),

  setSearching: (window, searching) =>
    set((state) => ({ searching: new Map(state.searching).set(window, searching) }))
}));
