import { createContext, useContext } from 'react';

export interface WindowContextValue {
  sessionId: string;
  sessionName: string;
  workspacePath: string | null;
}

export const WindowContext = createContext<WindowContextValue | null>(null);

export function useWindow(): WindowContextValue {
  const value = useContext(WindowContext);
  if (!value) {
    throw new Error('useWindow must be used within a Window route');
  }
  return value;
}
