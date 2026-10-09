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

export const FILE_READ = {
  DEFAULT_LIMIT: 500,
  SNIFF_BYTES: 8000,
  MAX_BYTES: 10 * 1024 * 1024
} as const;

export const FS_READ_ERRORS = {
  MISSING_PATH: 'read requires a path'
} as const;

export const IGNORED_PREFIXES = ['.git', 'node_modules'] as const;
