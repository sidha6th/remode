export const WS_PROTOCOLS = {
  WS: 'ws:',
  WSS: 'wss:'
} as const;

export const CONNECTION_DEFAULTS = {
  URL: 'ws://127.0.0.1:4599'
} as const;

export const CONNECTION_STORE = {
  NAME: 'connection'
} as const;
