export const CHANNELS = {
  TERMINAL: 'terminal',
  RESOURCE: 'resource'
} as const;

export const RESOURCE_SEGMENTS = {
  SESSIONS: 'sessions',
  SESSION: 'session',
  TERMINALS: 'terminals'
} as const;

export const RESOURCE_QUERY = {
  LIMIT: 'limit'
} as const;

export const SOCKET_EVENTS = {
  READY: 'ready',
  STATUS: 'status',
  ERROR: 'error',
  SESSIONS: 'sessions',
  TERMINALS: 'terminals',
  CREATED: 'created',
  EXIT: 'exit'
} as const;

export const TERMINAL_VIEW = {
  MAX_SCROLLBACK: 1000,
  CLIENT_SCROLLBACK: 2000
} as const;

export const TERMINAL_MOUSE = {
  NONE: 'none'
} as const;

export const TERMINAL_BUFFER = {
  NORMAL: 'normal',
  ALTERNATE: 'alternate'
} as const;

export const TERMINAL_RENDERER = {
  WEBGL_GLOBAL: 'WebglAddon'
} as const;

export const TERMINAL_SCROLL = {
  WHEEL_STEP_PX: 30,
  GLIDE_DECAY: 0.9,
  GLIDE_MIN_VELOCITY: 1,
  VELOCITY_SMOOTHING: 0.3
} as const;

export const BRIDGE_COMMANDS = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  REQUEST: 'request',
  CREATE: 'create',
  SWITCH: 'switch',
  KILL: 'kill',
  INPUT: 'input',
  LIST: 'list',
  CTRL: 'ctrl',
  FIT: 'fit',
  DETACH: 'detach'
} as const;

export const TERMINAL_STATUS = {
  SUCCESS: 'success',
  FAILED: 'failed'
} as const;

export const SERVER_FRAME = {
  TYPE: 'message'
} as const;

export const TERMINAL_ACTIONS = {
  CREATE: 'create',
  INPUT: 'input',
  RESIZE: 'resize',
  KILL: 'kill',
  LIST: 'list',
  ATTACH: 'attach'
} as const;

export const TERMINAL_EVENTS = {
  CREATED: 'created',
  DATA: 'data',
  EXIT: 'exit',
  KILLED: 'killed',
  LIST: 'list'
} as const;
