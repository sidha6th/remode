import { SOCKET_STATUS } from '../constants/socket.constants';
import { BRIDGE_COMMANDS } from '../../../common/constants/protocol.constants';
import { createStore } from '../../../common/controllers';
import { BridgeCommand } from '../types/bridge.types';
import { SOCKET, SocketStatus } from '../constants/socket.constants';

let timer: ReturnType<typeof setTimeout> | null = null;
let sender: ((command: BridgeCommand) => void) | null = null;
let target = '';

function clearTimer(): void {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
}

function backoffDelay(attempt: number): number {
  return Math.min(SOCKET.BASE_DELAY_MS * 2 ** (attempt - 1), SOCKET.MAX_DELAY_MS);
}

export interface SocketManagerState {
  status: SocketStatus;
  attempt: number;
  nextRetryAt: number | null;
  error: string | null;
  bind(send: (command: BridgeCommand) => void): void;
  connect(url: string): void;
  disconnect(): void;
  retryNow(): void;
  onOpen(): void;
  onClose(): void;
  onError(message: string): void;
}

export const useSocketManager = createStore<SocketManagerState>((set, get) => ({
  status: SOCKET_STATUS.IDLE,
  attempt: 0,
  nextRetryAt: null,
  error: null,

  bind: (send) => {
    sender = send;
  },

  connect: (url) => {
    target = url;
    clearTimer();
    set({ status: SOCKET_STATUS.CONNECTING, attempt: 0, nextRetryAt: null, error: null });
    sender?.({ type: BRIDGE_COMMANDS.CONNECT, url });
  },

  disconnect: () => {
    clearTimer();
    set({ status: SOCKET_STATUS.DISCONNECTED, nextRetryAt: null });
    sender?.({ type: BRIDGE_COMMANDS.DISCONNECT });
  },

  retryNow: () => {
    clearTimer();
    set({ status: SOCKET_STATUS.CONNECTING, attempt: 0, nextRetryAt: null, error: null });
    sender?.({ type: BRIDGE_COMMANDS.CONNECT, url: target });
  },

  onOpen: () => {
    clearTimer();
    set({ status: SOCKET_STATUS.CONNECTED, attempt: 0, nextRetryAt: null, error: null });
  },

  onError: (message) => set({ error: message }),

  onClose: () => {
    if (get().status === SOCKET_STATUS.DISCONNECTED) {
      return;
    }
    const attempt = get().attempt + 1;
    if (attempt > SOCKET.MAX_RETRIES) {
      set({ status: SOCKET_STATUS.FAILED, nextRetryAt: null });
      return;
    }
    const delay = backoffDelay(attempt);
    set({ status: SOCKET_STATUS.RECONNECTING, attempt, nextRetryAt: Date.now() + delay });
    clearTimer();
    timer = setTimeout(() => {
      timer = null;
      set({ status: SOCKET_STATUS.CONNECTING });
      sender?.({ type: BRIDGE_COMMANDS.CONNECT, url: target });
    }, delay);
  }
}));
