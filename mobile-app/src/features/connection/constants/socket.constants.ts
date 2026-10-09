export const SOCKET_FALLBACK_ERROR = 'socket error';

export const CREATE_PROMPT = {
  TITLE: 'Could not create terminal',
  FALLBACK: 'The terminal could not be created.',
  RETRY: 'Retry',
  CANCEL: 'Cancel',
  DISMISS: 'OK',
  PERMANENT: 'Retrying will not help — fix the shell or folder on the machine first.'
} as const;

export const SOCKET = {
  MAX_RETRIES: 10,
  BASE_DELAY_MS: 1000,
  MAX_DELAY_MS: 30 * 60 * 1000
} as const;

export const SOCKET_STATUS = {
  IDLE: 'idle',
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  RECONNECTING: 'reconnecting',
  DISCONNECTED: 'disconnected',
  FAILED: 'failed'
} as const;

export type SocketStatus = (typeof SOCKET_STATUS)[keyof typeof SOCKET_STATUS];

export const TERMINAL_VIEW_TEXT = {
  fallbackTitle: 'terminal',
  exited: 'This terminal has exited.',
  back: 'Back to terminals'
} as const;
