export const HUB = {
  MARKER_FILE: 'hub.json',
  UNREACHABLE_REASON:
    'Could not publish this window as the hub — other VS Code windows will not be able to connect to the phone.'
} as const;

export const HUB_ACTIONS = {
  REGISTER: 'register'
} as const;

export const HUB_ROLES = {
  UNKNOWN: 'unknown',
  HUB: 'hub',
  MEMBER: 'member'
} as const;
