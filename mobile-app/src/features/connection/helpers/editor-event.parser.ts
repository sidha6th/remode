import { EDITOR_EVENTS, SOCKET_EVENTS } from '../../../common/constants/protocol.constants';
import { SocketEvent } from '../types/socket-event.types';
import {
  isEditorCompletionsPayload,
  isEditorContent,
  isEditorHoverPayload,
  isEditorSignaturePayload,
  isEditorSummary,
  isEditorTokensPayload
} from './editor.guards';
import { Json, listOf, text } from './socket-event.guards';

export function editorEvent(frame: Json): SocketEvent | null {
  const window = text(frame.window);
  if (!window) {
    return null;
  }
  if (frame.event === EDITOR_EVENTS.EDITORS) {
    return { type: SOCKET_EVENTS.EDITORS, window, editors: listOf(frame.payload, isEditorSummary) };
  }
  if (frame.event === EDITOR_EVENTS.OPENED && isEditorContent(frame.payload)) {
    return { type: SOCKET_EVENTS.EDITOR_OPENED, window, content: frame.payload };
  }
  if (frame.event === EDITOR_EVENTS.SAVED && isEditorContent(frame.payload)) {
    return { type: SOCKET_EVENTS.EDITOR_SAVED, window, content: frame.payload };
  }
  if (frame.event === EDITOR_EVENTS.TOKENS && isEditorTokensPayload(frame.payload)) {
    return { type: SOCKET_EVENTS.EDITOR_TOKENS, window, tokens: frame.payload };
  }
  if (frame.event === EDITOR_EVENTS.FORMATTED && isEditorContent(frame.payload)) {
    return { type: SOCKET_EVENTS.EDITOR_FORMATTED, window, content: frame.payload };
  }
  if (frame.event === EDITOR_EVENTS.HOVER && isEditorHoverPayload(frame.payload)) {
    return { type: SOCKET_EVENTS.EDITOR_HOVER, window, hover: frame.payload };
  }
  if (frame.event === EDITOR_EVENTS.COMPLETIONS && isEditorCompletionsPayload(frame.payload)) {
    return { type: SOCKET_EVENTS.EDITOR_COMPLETIONS, window, completions: frame.payload };
  }
  if (frame.event === EDITOR_EVENTS.SIGNATURE && isEditorSignaturePayload(frame.payload)) {
    return { type: SOCKET_EVENTS.EDITOR_SIGNATURE, window, signature: frame.payload };
  }
  return null;
}
