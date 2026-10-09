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

export interface EditorFocusRequest {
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
