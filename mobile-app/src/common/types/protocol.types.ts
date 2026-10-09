import { FILE_NODE_TYPES, GIT_NODE_TYPES, GIT_REPO_KINDS, TERMINAL_STATUS } from '../constants/protocol.constants';

export type GitNodeType = (typeof GIT_NODE_TYPES)[keyof typeof GIT_NODE_TYPES];

export type GitRepoKind = (typeof GIT_REPO_KINDS)[keyof typeof GIT_REPO_KINDS];

export type FileNodeType = (typeof FILE_NODE_TYPES)[keyof typeof FILE_NODE_TYPES];

export interface FileNode {
  name: string;
  path: string;
  type: FileNodeType;
}

export interface FileTreePayload {
  dir: string;
  entries: FileNode[];
}

export interface FileChangePayload {
  path: string;
  kind: string;
}

export interface FileTreeRequest {
  root?: string;
}

export interface EditorSummary {
  path: string;
  name: string;
  active: boolean;
  dirty: boolean;
}

export interface EditorContent {
  path: string;
  name: string;
  content: string;
  languageId: string;
  binary: boolean;
  tooLarge: boolean;
}

export interface EditorOpenRequest {
  path: string;
}

export interface EditorCloseRequest {
  path: string;
}

export interface EditorSaveRequest {
  path: string;
  content: string;
}

export interface EditorTokensRequest {
  path: string;
}

export interface EditorTokensPayload {
  path: string;
  tokenTypes: string[];
  data: number[];
}

export interface EditorFormatRequest {
  path: string;
  content: string;
}

export interface EditorHoverRequest {
  path: string;
  line: number;
  character: number;
}

export interface EditorHoverPayload {
  path: string;
  line: number;
  character: number;
  contents: string;
}

export interface EditorCompletionsRequest {
  path: string;
  content: string;
  line: number;
  character: number;
  requestId: number;
}

export interface EditorCompletionItem {
  label: string;
  insertText: string;
  type: string;
  detail: string;
}

export interface EditorCompletionsPayload {
  path: string;
  requestId: number;
  items: EditorCompletionItem[];
}

export interface EditorSignatureRequest {
  path: string;
  content: string;
  line: number;
  character: number;
}

export interface EditorSignaturePayload {
  path: string;
  label: string;
  activeParameter: string;
  documentation: string;
}

export interface GitTreeNode {
  name: string;
  path: string;
  type: GitNodeType;
  status?: number;
  staged?: boolean;
  children?: GitTreeNode[];
}

export interface GitRepoTree {
  root: string;
  name: string;
  description: string;
  branch: string;
  kind: GitRepoKind;
  merge: GitTreeNode[];
  staged: GitTreeNode[];
  working: GitTreeNode[];
}

export interface GitTreePayload {
  available: boolean;
  repositories: GitRepoTree[];
}

export interface GitPathRequest {
  root: string;
  path: string;
}

export interface GitGroupRequest {
  root: string;
  group?: string;
}

export interface GitContentRequest {
  root: string;
  path: string;
  staged: boolean;
}

export interface GitHunkRequest {
  root: string;
  path: string;
  content: string;
}

export interface GitFileSide {
  text: string;
  bytes: number;
  binary: boolean;
  tooLarge: boolean;
}

export interface GitContentPayload {
  root: string;
  path: string;
  staged: boolean;
  status: number;
  original: GitFileSide;
  modified: GitFileSide;
}

export type RequestPayload =
  | GitPathRequest
  | GitGroupRequest
  | GitContentRequest
  | GitHunkRequest
  | FileTreeRequest
  | EditorOpenRequest
  | EditorSaveRequest
  | EditorTokensRequest
  | EditorFormatRequest
  | EditorHoverRequest
  | EditorCompletionsRequest
  | EditorSignatureRequest
  | SearchQuery;

export interface SearchQuery {
  query: string;
  caseSensitive?: boolean;
  wholeWord?: boolean;
  regex?: boolean;
}

export interface SearchRange {
  start: number;
  end: number;
}

export interface SearchMatch {
  line: number;
  text: string;
  ranges: SearchRange[];
}

export interface SearchFileResult {
  path: string;
  matches: SearchMatch[];
}

export interface SearchResultsPayload {
  query: string;
  files: SearchFileResult[];
  total: number;
  fileCount: number;
  capped: boolean;
  error?: string;
}

export interface WindowPresence {
  id: string;
  name: string;
  workspacePath: string | null;
  pid: number;
  openedAt: number;
}

export interface TerminalSummary {
  id: string;
  name: string;
  path: string;
  type: string;
}

export type TerminalCreateStatus = (typeof TERMINAL_STATUS)[keyof typeof TERMINAL_STATUS];

export interface Identified {
  id: string;
}

export interface ResourceState<T extends Identified> {
  data: Map<string, T[]>;
  itemsFor(url: string): T[] | undefined;
  setFor(url: string, items: T[]): void;
  upsertIn(url: string, item: T): void;
  removeFrom(url: string, itemId: string): void;
  drop(url: string): void;
}
