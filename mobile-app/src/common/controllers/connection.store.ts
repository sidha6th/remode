import { createPersistedStore } from './store.factory';
import { CONNECTION_DEFAULTS, CONNECTION_STORE } from '../constants/connection.constants';

export interface ConnectionState {
  url: string;
  setUrl(url: string): void;
}

export const useConnectionStore = createPersistedStore<ConnectionState>(
  (set) => ({
    url: CONNECTION_DEFAULTS.URL,
    setUrl: (url) => set({ url })
  }),
  { name: CONNECTION_STORE.NAME }
);
