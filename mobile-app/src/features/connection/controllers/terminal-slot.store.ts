import { createStore } from '../../../common/controllers';
import { Rect } from '../types/connection.types';

export interface TerminalSlotState {
  open: boolean;
  sessionId: string | null;
  terminalId: string | null;
  rect: Rect | null;
  openTerminal(sessionId: string, terminalId: string): void;
  close(): void;
  setRect(rect: Rect): void;
}

export const useTerminalSlot = createStore<TerminalSlotState>((set) => ({
  open: false,
  sessionId: null,
  terminalId: null,
  rect: null,
  openTerminal: (sessionId, terminalId) => set({ open: true, sessionId, terminalId }),
  close: () => set({ open: false, terminalId: null }),
  setRect: (rect) => set({ rect })
}));
