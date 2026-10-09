import { SOCKET_EVENTS } from '../../../common/constants/protocol.constants';
import {
  EditorCompletionsPayload,
  EditorContent,
  EditorHoverPayload,
  EditorSignaturePayload,
  EditorSummary,
  EditorTokensPayload,
  FileChangePayload,
  FileTreePayload,
  GitContentPayload,
  GitTreePayload,
  SearchResultsPayload,
  TerminalCreateStatus,
  TerminalSummary,
  WindowPresence
} from '../../../common/types';

export interface ReadyEvent {
  type: typeof SOCKET_EVENTS.READY;
}

export interface StatusEvent {
  type: typeof SOCKET_EVENTS.STATUS;
  connected: boolean;
}

export interface ErrorEvent {
  type: typeof SOCKET_EVENTS.ERROR;
  message: string;
}

export interface SessionsEvent {
  type: typeof SOCKET_EVENTS.SESSIONS;
  url: string;
  sessions: WindowPresence[];
}

export interface TerminalsEvent {
  type: typeof SOCKET_EVENTS.TERMINALS;
  url: string;
  window: string | null;
  terminals: TerminalSummary[];
}

export interface TerminalCreatedEvent {
  type: typeof SOCKET_EVENTS.CREATED;
  status: TerminalCreateStatus;
  terminal: TerminalSummary | null;
  error: string | null;
  retryable: boolean;
  window: string | null;
}

export interface TerminalExitEvent {
  type: typeof SOCKET_EVENTS.EXIT;
  terminalId: string;
  window: string | null;
}

export interface GitTreeEvent {
  type: typeof SOCKET_EVENTS.GIT_TREE;
  window: string;
  tree: GitTreePayload;
}

export interface GitContentEvent {
  type: typeof SOCKET_EVENTS.GIT_CONTENT;
  window: string;
  content: GitContentPayload;
}

export interface GitErrorEvent {
  type: typeof SOCKET_EVENTS.GIT_ERROR;
  window: string | null;
  message: string;
}

export interface FilesTreeEvent {
  type: typeof SOCKET_EVENTS.FILES_TREE;
  window: string;
  tree: FileTreePayload;
}

export interface FilesChangedEvent {
  type: typeof SOCKET_EVENTS.FILES_CHANGED;
  window: string;
  change: FileChangePayload;
}

export interface EditorsEvent {
  type: typeof SOCKET_EVENTS.EDITORS;
  window: string;
  editors: EditorSummary[];
}

export interface EditorOpenedEvent {
  type: typeof SOCKET_EVENTS.EDITOR_OPENED;
  window: string;
  content: EditorContent;
}

export interface EditorSavedEvent {
  type: typeof SOCKET_EVENTS.EDITOR_SAVED;
  window: string;
  content: EditorContent;
}

export interface EditorTokensEvent {
  type: typeof SOCKET_EVENTS.EDITOR_TOKENS;
  window: string;
  tokens: EditorTokensPayload;
}

export interface EditorFormattedEvent {
  type: typeof SOCKET_EVENTS.EDITOR_FORMATTED;
  window: string;
  content: EditorContent;
}

export interface EditorHoverEvent {
  type: typeof SOCKET_EVENTS.EDITOR_HOVER;
  window: string;
  hover: EditorHoverPayload;
}

export interface EditorCompletionsEvent {
  type: typeof SOCKET_EVENTS.EDITOR_COMPLETIONS;
  window: string;
  completions: EditorCompletionsPayload;
}

export interface EditorSignatureEvent {
  type: typeof SOCKET_EVENTS.EDITOR_SIGNATURE;
  window: string;
  signature: EditorSignaturePayload;
}

export interface SearchResultsEvent {
  type: typeof SOCKET_EVENTS.SEARCH_RESULTS;
  window: string;
  results: SearchResultsPayload;
}

export type SocketEvent =
  | ReadyEvent
  | StatusEvent
  | ErrorEvent
  | SessionsEvent
  | TerminalsEvent
  | TerminalCreatedEvent
  | TerminalExitEvent
  | GitTreeEvent
  | GitContentEvent
  | GitErrorEvent
  | FilesTreeEvent
  | FilesChangedEvent
  | EditorsEvent
  | EditorOpenedEvent
  | EditorSavedEvent
  | EditorTokensEvent
  | EditorFormattedEvent
  | EditorHoverEvent
  | EditorCompletionsEvent
  | EditorSignatureEvent
  | SearchResultsEvent;
