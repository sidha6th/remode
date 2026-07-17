export const APP = {
  ID: 'mobile-bridge',
  NAME: 'Mobile Bridge',
  OUTPUT_CHANNEL: 'Mobile Bridge',
  CONFIG_SECTION: 'mobileBridge'
} as const;

export const CONFIG_KEYS = {
  HOST: 'host',
  PORT: 'port',
  SHELL: 'shell',
  OWN_TERMINALS: 'ownTerminals',
  ENABLED: 'enabled'
} as const;

export const CONNECTION_HOSTS = {
  LOCAL: '127.0.0.1',
  OPEN: '0.0.0.0'
} as const;

export const DEFAULT_CONNECTION = {
  HOST: CONNECTION_HOSTS.LOCAL,
  PORT: 4599
} as const;

export const COMMANDS = {
  START: 'mobileBridge.start',
  STOP: 'mobileBridge.stop'
} as const;

export const SERVER_ERROR_ACTIONS = {
  RETRY: 'Retry',
  SETTINGS: 'Open Settings'
} as const;

export const VSCODE_COMMANDS = {
  OPEN_SETTINGS: 'workbench.action.openSettings'
} as const;
