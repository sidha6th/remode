import {
  EditorCompletionItem,
  EditorCompletionsPayload,
  EditorContent,
  EditorHoverPayload,
  EditorSignaturePayload,
  EditorSummary,
  EditorTokensPayload
} from '../../../common/types';
import { isRecord } from './socket-event.guards';

export function isEditorSummary(value: unknown): value is EditorSummary {
  return (
    isRecord(value) &&
    typeof value.path === 'string' &&
    typeof value.name === 'string' &&
    typeof value.active === 'boolean' &&
    typeof value.dirty === 'boolean'
  );
}

export function isEditorContent(value: unknown): value is EditorContent {
  return (
    isRecord(value) &&
    typeof value.path === 'string' &&
    typeof value.name === 'string' &&
    typeof value.content === 'string' &&
    typeof value.languageId === 'string' &&
    typeof value.binary === 'boolean' &&
    typeof value.tooLarge === 'boolean'
  );
}

export function isEditorTokensPayload(value: unknown): value is EditorTokensPayload {
  return (
    isRecord(value) &&
    typeof value.path === 'string' &&
    Array.isArray(value.tokenTypes) &&
    value.tokenTypes.every((type) => typeof type === 'string') &&
    Array.isArray(value.data) &&
    value.data.every((entry) => typeof entry === 'number')
  );
}

export function isEditorHoverPayload(value: unknown): value is EditorHoverPayload {
  return (
    isRecord(value) &&
    typeof value.path === 'string' &&
    typeof value.line === 'number' &&
    typeof value.character === 'number' &&
    typeof value.contents === 'string'
  );
}

function isCompletionItem(value: unknown): value is EditorCompletionItem {
  return (
    isRecord(value) &&
    typeof value.label === 'string' &&
    typeof value.insertText === 'string' &&
    typeof value.type === 'string' &&
    typeof value.detail === 'string'
  );
}

export function isEditorCompletionsPayload(value: unknown): value is EditorCompletionsPayload {
  return (
    isRecord(value) &&
    typeof value.path === 'string' &&
    typeof value.requestId === 'number' &&
    Array.isArray(value.items) &&
    value.items.every(isCompletionItem)
  );
}

export function isEditorSignaturePayload(value: unknown): value is EditorSignaturePayload {
  return (
    isRecord(value) &&
    typeof value.path === 'string' &&
    typeof value.label === 'string' &&
    typeof value.activeParameter === 'string' &&
    typeof value.documentation === 'string'
  );
}
