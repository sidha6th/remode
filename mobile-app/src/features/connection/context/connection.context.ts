import { createContext, useContext } from 'react';
import { BridgeCommand } from '../types/bridge.types';

export interface ConnectionApi {
  send(command: BridgeCommand): void;
}

export const ConnectionContext = createContext<ConnectionApi | null>(null);

export function useConnection(): ConnectionApi {
  const api = useContext(ConnectionContext);
  if (!api) {
    throw new Error('useConnection must be used within ConnectionProvider');
  }
  return api;
}
