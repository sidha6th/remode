import { createStore } from './store.factory';
import { resourceKey } from '../helpers';
import { Identified, ResourceState } from '../types';

export const EMPTY_RESOURCE: readonly never[] = [];

function replaceSlice<T>(data: Map<string, T[]>, url: string, items: T[]): Map<string, T[]> {
  return new Map(data).set(resourceKey(url), items);
}

export function createResourceStore<T extends Identified>() {
  return createStore<ResourceState<T>>((set, get) => ({
    data: new Map<string, T[]>(),

    itemsFor: (url) => get().data.get(resourceKey(url)),

    setFor: (url, items) => set((state) => ({ data: replaceSlice(state.data, url, items) })),

    upsertIn: (url, item) =>
      set((state) => {
        const current = state.data.get(resourceKey(url));
        if (!current) {
          return state;
        }
        const rest = current.filter((existing) => existing.id !== item.id);
        return { data: replaceSlice(state.data, url, [...rest, item]) };
      }),

    removeFrom: (url, itemId) =>
      set((state) => {
        const current = state.data.get(resourceKey(url));
        if (!current) {
          return state;
        }
        return { data: replaceSlice(state.data, url, current.filter((item) => item.id !== itemId)) };
      }),

    drop: (url) =>
      set((state) => {
        const next = new Map(state.data);
        next.delete(resourceKey(url));
        return { data: next };
      })
  }));
}
