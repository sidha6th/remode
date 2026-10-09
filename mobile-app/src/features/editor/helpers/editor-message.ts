import { EDITOR_MSG } from '../constants/editor.constants';

export interface EditorReadyMessage {
  type: typeof EDITOR_MSG.READY;
  path: string;
}

export interface EditorDirtyMessage {
  type: typeof EDITOR_MSG.DIRTY;
  path: string;
}

export interface EditorTextMessage {
  type: typeof EDITOR_MSG.TEXT;
  path: string;
  text: string;
  intent: string;
}

export interface EditorHoverMessage {
  type: typeof EDITOR_MSG.HOVER;
  path: string;
  line: number;
  character: number;
}

export interface EditorCompletionsMessage {
  type: typeof EDITOR_MSG.COMPLETIONS;
  path: string;
  requestId: number;
  content: string;
  line: number;
  character: number;
}

export interface EditorSignatureMessage {
  type: typeof EDITOR_MSG.SIGNATURE;
  path: string;
  content: string;
  line: number;
  character: number;
}

export interface EditorSignatureClearMessage {
  type: typeof EDITOR_MSG.SIGNATURE_CLEAR;
  path: string;
}

export type EditorMessage =
  | EditorReadyMessage
  | EditorDirtyMessage
  | EditorTextMessage
  | EditorHoverMessage
  | EditorCompletionsMessage
  | EditorSignatureMessage
  | EditorSignatureClearMessage;

export function parseEditorMessage(raw: string): EditorMessage | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const record = value as Record<string, unknown>;
  if (typeof record.path !== 'string') {
    return null;
  }
  if (record.type === EDITOR_MSG.READY) {
    return { type: EDITOR_MSG.READY, path: record.path };
  }
  if (record.type === EDITOR_MSG.DIRTY) {
    return { type: EDITOR_MSG.DIRTY, path: record.path };
  }
  if (record.type === EDITOR_MSG.TEXT && typeof record.text === 'string' && typeof record.intent === 'string') {
    return { type: EDITOR_MSG.TEXT, path: record.path, text: record.text, intent: record.intent };
  }
  if (record.type === EDITOR_MSG.HOVER && typeof record.line === 'number' && typeof record.character === 'number') {
    return { type: EDITOR_MSG.HOVER, path: record.path, line: record.line, character: record.character };
  }
  if (
    record.type === EDITOR_MSG.COMPLETIONS &&
    typeof record.requestId === 'number' &&
    typeof record.content === 'string' &&
    typeof record.line === 'number' &&
    typeof record.character === 'number'
  ) {
    return {
      type: EDITOR_MSG.COMPLETIONS,
      path: record.path,
      requestId: record.requestId,
      content: record.content,
      line: record.line,
      character: record.character
    };
  }
  if (
    record.type === EDITOR_MSG.SIGNATURE &&
    typeof record.content === 'string' &&
    typeof record.line === 'number' &&
    typeof record.character === 'number'
  ) {
    return {
      type: EDITOR_MSG.SIGNATURE,
      path: record.path,
      content: record.content,
      line: record.line,
      character: record.character
    };
  }
  if (record.type === EDITOR_MSG.SIGNATURE_CLEAR) {
    return { type: EDITOR_MSG.SIGNATURE_CLEAR, path: record.path };
  }
  return null;
}
