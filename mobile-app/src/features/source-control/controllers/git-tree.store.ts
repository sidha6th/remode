import { createStore } from '../../../common/controllers';
import { GitTreePayload } from '../../../common/types';

export interface GitTreeState {
  trees: Map<string, GitTreePayload>;
  errors: Map<string, string>;
  setTree(window: string, tree: GitTreePayload): void;
  setError(window: string, message: string): void;
  clearError(window: string): void;
}

function without(map: Map<string, string>, key: string): Map<string, string> {
  const next = new Map(map);
  next.delete(key);
  return next;
}

export const useGitTreeStore = createStore<GitTreeState>((set) => ({
  trees: new Map<string, GitTreePayload>(),
  errors: new Map<string, string>(),

  setTree: (window, tree) =>
    set((state) => ({
      trees: new Map(state.trees).set(window, tree),
      errors: without(state.errors, window)
    })),

  setError: (window, message) =>
    set((state) => ({ errors: new Map(state.errors).set(window, message) })),

  clearError: (window) => set((state) => ({ errors: without(state.errors, window) }))
}));
