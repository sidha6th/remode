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

export const IGNORED_PREFIXES = ['.git', 'node_modules'] as const;
