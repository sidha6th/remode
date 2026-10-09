import { createStore } from '../../../common/controllers';
import { Rect } from '../types/connection.types';

export interface TerminalSlotState {
  sessionId: string | null;
  terminalId: string | null;
  rect: Rect | null;
  visible: boolean;
  openTerminal(sessionId: string, terminalId: string): void;
  setRect(rect: Rect): void;
  setVisible(visible: boolean): void;
  close(): void;
}

export const useTerminalSlot = createStore<TerminalSlotState>((set) => ({
  sessionId: null,
  terminalId: null,
  rect: null,
  visible: false,
  openTerminal: (sessionId, terminalId) => set({ sessionId, terminalId, rect: null, visible: true }),
  setRect: (rect) => set({ rect }),
  setVisible: (visible) => set({ visible }),
  close: () => set({ sessionId: null, terminalId: null, rect: null, visible: false })
}));
