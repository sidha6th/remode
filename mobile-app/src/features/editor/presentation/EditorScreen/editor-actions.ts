import { MutableRefObject, RefObject } from 'react';
import WebView from 'react-native-webview';
import {
  requestCloseEditor,
  requestEditorCompletions,
  requestEditorFocus,
  requestEditorHover,
  requestEditorSignature,
  requestFormatEditor,
  requestSaveEditor
} from '../../../connection/helpers/editor-events';
import { useEditorSignature } from '../../controllers/editor-signature.store';
import { returnToFilesList } from '../../helpers/editor-navigation';
import { BridgeCommand } from '../../../connection/types/bridge.types';
import { EDITOR_CMD, EDITOR_INTENT, EDITOR_MSG, EditorIntent } from '../../constants/editor.constants';
import { confirmUnsaved } from '../../helpers/confirm-unsaved';
import { parseEditorMessage } from '../../helpers/editor-message';
import { editorKey, useEditorContent } from '../../controllers/editor-content.store';
import { useEditorSession } from '../../controllers/editor-session.store';
import { useOpenEditors } from '../../controllers/open-editors.store';

type Send = (command: BridgeCommand) => void;
type Web = RefObject<WebView | null>;
type Pending = MutableRefObject<string | null>;

function requestText(webRef: Web, intent: EditorIntent): void {
  webRef.current?.postMessage(JSON.stringify({ type: EDITOR_CMD.REQUEST_TEXT, intent }));
}

function nextActive(sessionId: string, closing: string): string | null {
  const editors = useOpenEditors.getState().editors.get(sessionId) ?? [];
  return editors.find((editor) => editor.path !== closing)?.path ?? null;
}

function closeAfter(send: Send, sessionId: string, path: string): void {
  requestCloseEditor(send, sessionId, path);
  const session = useEditorSession.getState();
  session.clearFile(sessionId, path);
  if ((session.active[sessionId] ?? null) === path) {
    const next = nextActive(sessionId, path);
    session.setActive(sessionId, next);
    if (next === null) {
      returnToFilesList();
    }
  }
}

export function selectTab(send: Send, webRef: Web, pending: Pending, sessionId: string, path: string): void {
  const session = useEditorSession.getState();
  const active = session.active[sessionId] ?? null;
  if (path === active) {
    return;
  }
  requestEditorFocus(send, sessionId, path);
  if (!active) {
    session.setActive(sessionId, path);
    return;
  }
  pending.current = path;
  requestText(webRef, EDITOR_INTENT.SWITCH);
}

export function saveActive(webRef: Web, sessionId: string): void {
  if ((useEditorSession.getState().active[sessionId] ?? null) !== null) {
    requestText(webRef, EDITOR_INTENT.SAVE);
  }
}

export function formatActive(webRef: Web, sessionId: string): void {
  if ((useEditorSession.getState().active[sessionId] ?? null) !== null) {
    requestText(webRef, EDITOR_INTENT.FORMAT);
  }
}

export function closeTab(send: Send, webRef: Web, sessionId: string, path: string): void {
  const session = useEditorSession.getState();
  const editors = useOpenEditors.getState().editors.get(sessionId) ?? [];
  const summary = editors.find((editor) => editor.path === path);
  const isDirty = session.dirty[editorKey(sessionId, path)] || (summary?.dirty ?? false);
  if (!isDirty) {
    closeAfter(send, sessionId, path);
    return;
  }
  confirmUnsaved(
    summary?.name ?? path,
    () => saveThenClose(send, webRef, sessionId, path),
    () => closeAfter(send, sessionId, path)
  );
}

function saveThenClose(send: Send, webRef: Web, sessionId: string, path: string): void {
  const session = useEditorSession.getState();
  if ((session.active[sessionId] ?? null) === path) {
    requestText(webRef, EDITOR_INTENT.CLOSE);
    return;
  }
  const draft = session.drafts[editorKey(sessionId, path)];
  if (draft !== undefined) {
    requestSaveEditor(send, sessionId, path, draft);
  }
  closeAfter(send, sessionId, path);
}

export function handleEditorMessage(send: Send, pending: Pending, sessionId: string, raw: string): void {
  const message = parseEditorMessage(raw);
  if (!message) {
    return;
  }
  const session = useEditorSession.getState();
  if (message.type === EDITOR_MSG.DIRTY) {
    session.setDirty(sessionId, message.path, true);
    return;
  }
  if (message.type === EDITOR_MSG.HOVER) {
    requestEditorHover(send, sessionId, message.path, message.line, message.character);
    return;
  }
  if (message.type === EDITOR_MSG.COMPLETIONS) {
    requestEditorCompletions(
      send,
      sessionId,
      message.path,
      message.content,
      message.line,
      message.character,
      message.requestId
    );
    return;
  }
  if (message.type === EDITOR_MSG.SIGNATURE) {
    requestEditorSignature(send, sessionId, message.path, message.content, message.line, message.character);
    return;
  }
  if (message.type === EDITOR_MSG.SIGNATURE_CLEAR) {
    useEditorSignature.getState().clear();
    return;
  }
  if (message.type === EDITOR_MSG.TEXT) {
    onText(send, session, pending, sessionId, message.path, message.text, message.intent);
  }
}

function onText(
  send: Send,
  session: ReturnType<typeof useEditorSession.getState>,
  pending: Pending,
  sessionId: string,
  path: string,
  text: string,
  intent: string
): void {
  if (intent === EDITOR_INTENT.SAVE) {
    requestSaveEditor(send, sessionId, path, text);
  } else if (intent === EDITOR_INTENT.FORMAT) {
    requestFormatEditor(send, sessionId, path, text);
  } else if (intent === EDITOR_INTENT.SWITCH) {
    session.setDraft(sessionId, path, text);
    session.setActive(sessionId, pending.current);
    pending.current = null;
  } else if (intent === EDITOR_INTENT.CLOSE) {
    requestSaveEditor(send, sessionId, path, text);
    closeAfter(send, sessionId, path);
  }
}
