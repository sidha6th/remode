export const ERRNO = {
  ADDRESS_IN_USE: 'EADDRINUSE',
  PERMISSION: 'EPERM',
  NOT_FOUND: 'ENOENT',
  ACCESS: 'EACCES',
  NOT_A_DIRECTORY: 'ENOTDIR'
} as const;

export const PERMANENT_SPAWN_ERRORS: readonly string[] = [
  ERRNO.NOT_FOUND,
  ERRNO.ACCESS,
  ERRNO.NOT_A_DIRECTORY,
  ERRNO.PERMISSION
];

export const PLATFORMS = {
  WINDOWS: 'win32',
  MAC: 'darwin'
} as const;
