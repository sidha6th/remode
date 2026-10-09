import { NavigatorScreenParams } from '@react-navigation/native';

export const ROUTES = {
  SESSIONS: 'Sessions',
  WINDOW: 'Window'
} as const;

export const WINDOW_TAB_ROUTES = {
  TERMINAL: 'TerminalTab',
  SOURCE_CONTROL: 'SourceControlTab',
  FILES: 'FilesTab',
  SEARCH: 'SearchTab'
} as const;

export type WindowTabRoute = (typeof WINDOW_TAB_ROUTES)[keyof typeof WINDOW_TAB_ROUTES];

export const TERMINAL_ROUTES = {
  LIST: 'TerminalList',
  VIEW: 'TerminalView'
} as const;

export const SOURCE_CONTROL_ROUTES = {
  LIST: 'SourceControlList',
  DIFF: 'DiffView'
} as const;

export const FILE_ROUTES = {
  LIST: 'FilesList',
  EDITOR: 'Editor'
} as const;

export type RootStackParamList = {
  Sessions: undefined;
  Window: { sessionId: string; sessionName: string; workspacePath: string | null };
};

export type WindowTabParamList = {
  TerminalTab: undefined;
  SourceControlTab: undefined;
  FilesTab: NavigatorScreenParams<FilesStackParamList> | undefined;
  SearchTab: undefined;
};

export type TerminalStackParamList = {
  TerminalList: undefined;
  TerminalView: undefined;
};

export type SourceControlStackParamList = {
  SourceControlList: undefined;
  DiffView: { root: string; path: string; staged: boolean };
};

export type FilesStackParamList = {
  FilesList: undefined;
  Editor: undefined;
};
