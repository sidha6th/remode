import { create, StateCreator } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistedStorage } from './storage';

export function createStore<T>(initializer: StateCreator<T>) {
  return create<T>()(initializer);
}

export interface PersistConfig<T> {
  name: string;
  version?: number;
  partialize?: (state: T) => Partial<T>;
}

export function createPersistedStore<T>(initializer: StateCreator<T>, config: PersistConfig<T>) {
  return create<T>()(
    persist(initializer, {
      name: config.name,
      version: config.version ?? 1,
      storage: persistedStorage,
      ...(config.partialize ? { partialize: config.partialize as (state: T) => T } : {})
    })
  );
}
