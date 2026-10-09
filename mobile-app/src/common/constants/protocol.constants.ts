export const CHANNELS = {
  TERMINAL: 'terminal',
  RESOURCE: 'resource',
  GIT: 'git',
  FILESYSTEM: 'filesystem',
  EDITOR: 'editor',
  SEARCH: 'search'
} as const;

export const SEARCH_ACTIONS = {
  QUERY: 'query'
} as const;

export const SEARCH_EVENTS = {
  RESULTS: 'results'
} as const;

export const EDITOR_ACTIONS = {
  LIST: 'list',
  OPEN: 'open',
  CLOSE: 'close',
  FOCUS: 'focus',
  SAVE: 'save',
  TOKENS: 'tokens',
  FORMAT: 'format',
  HOVER: 'hover',
  COMPLETIONS: 'completions',
  SIGNATURE: 'signature'
} as const;

export const EDITOR_EVENTS = {
  EDITORS: 'editors',
  OPENED: 'opened',
  SAVED: 'saved',
  TOKENS: 'tokens',
  FORMATTED: 'formatted',
  HOVER: 'hover',
  COMPLETIONS: 'completions',
  SIGNATURE: 'signature'
} as const;

export const FS_ACTIONS = {
  TREE: 'tree',
  READ: 'read',
  WATCH: 'watch'
} as const;

export const FS_EVENTS = {
  TREE: 'tree',
  CONTENT: 'content',
  CHANGED: 'changed',
  WATCHING: 'watching'
} as const;

export const FS_CHANGE_KINDS = {
  CREATED: 'created',
  CHANGED: 'changed',
  DELETED: 'deleted'
} as const;

export const FILE_NODE_TYPES = {
  FILE: 'file',
  DIRECTORY: 'directory'
} as const;

export const GIT_ACTIONS = {
  STATUS: 'status',
  TREE: 'tree',
  CONTENT: 'content',
  STAGE: 'stage',
  UNSTAGE: 'unstage',
  STAGE_ALL: 'stageAll',
  UNSTAGE_ALL: 'unstageAll',
  STAGE_HUNK: 'stageHunk',
  REVERT_HUNK: 'revertHunk'
} as const;

export const GIT_EVENTS = {
  STATUS: 'status',
  TREE: 'tree',
  CONTENT: 'content',
  ERROR: 'error'
} as const;

export const GIT_NODE_TYPES = {
  DIR: 'dir',
  FILE: 'file'
} as const;

export const GIT_REPO_KINDS = {
  REPOSITORY: 'repository',
  WORKTREE: 'worktree',
  SUBMODULE: 'submodule'
} as const;

export const PATH_SEP = '/';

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
  EXIT: 'exit',
  GIT_TREE: 'gitTree',
  GIT_CONTENT: 'gitContent',
  GIT_ERROR: 'gitError',
  FILES_TREE: 'filesTree',
  FILES_CHANGED: 'filesChanged',
  EDITORS: 'editors',
  EDITOR_OPENED: 'editorOpened',
  EDITOR_SAVED: 'editorSaved',
  EDITOR_TOKENS: 'editorTokens',
  EDITOR_FORMATTED: 'editorFormatted',
  EDITOR_HOVER: 'editorHover',
  EDITOR_COMPLETIONS: 'editorCompletions',
  EDITOR_SIGNATURE: 'editorSignature',
  SEARCH_RESULTS: 'searchResults'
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
