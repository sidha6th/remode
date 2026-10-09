import { createPersistedStore } from './store.factory';

export interface CollapseState {
  collapsed: Record<string, boolean>;
  isCollapsed(key: string): boolean;
  toggle(key: string): void;
}

export function createCollapseStore(name: string, version = 1) {
  return createPersistedStore<CollapseState>(
    (set, get) => ({
      collapsed: {},

      isCollapsed: (key) => get().collapsed[key] === true,

      toggle: (key) =>
        set((state) => ({ collapsed: { ...state.collapsed, [key]: !state.collapsed[key] } }))
    }),
    { name, version, partialize: (state) => ({ collapsed: state.collapsed }) }
  );
}
