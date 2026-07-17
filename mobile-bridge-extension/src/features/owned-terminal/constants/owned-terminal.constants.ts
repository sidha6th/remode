export const OWNED_TERMINAL = {
  PROFILE_ID: 'mobileBridge.ownedTerminal',
  TITLE: 'Mobile Bridge Terminal',
  SAVED_STATE_KEY: 'mobileBridge.savedDefaultProfile'
} as const;

export const VSCODE_TERMINAL = {
  DEFAULT_PROFILE_PREFIX: 'terminal.integrated.defaultProfile',
  PLATFORM: {
    WINDOWS: 'windows',
    MAC: 'osx',
    LINUX: 'linux'
  }
} as const;
