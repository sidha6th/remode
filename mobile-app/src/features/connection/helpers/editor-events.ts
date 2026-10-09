import {
  BRIDGE_COMMANDS,
  CHANNELS,
  EDITOR_ACTIONS
} from '../../../common/constants/protocol.constants';
import { useOpenEditors } from '../../editor/controllers/open-editors.store';
import { editorKey, useEditorContent } from '../../editor/controllers/editor-content.store';
import { useEditorSession } from '../../editor/controllers/editor-session.store';
import { useEditorTokens } from '../../editor/controllers/editor-tokens.store';
import { useEditorHover } from '../../editor/controllers/editor-hover.store';
import { useEditorCompletions } from '../../editor/controllers/editor-completions.store';
import { useEditorSignature } from '../../editor/controllers/editor-signature.store';
import { returnToFilesList } from '../../editor/helpers/editor-navigation';
import { BridgeCommand } from '../types/bridge.types';
import {
  EditorCompletionsEvent,
  EditorFormattedEvent,
  EditorHoverEvent,
  EditorOpenedEvent,
  EditorSavedEvent,
  EditorSignatureEvent,
  EditorTokensEvent,
  EditorsEvent
} from '../types/socket-event.types';

type Send = (command: BridgeCommand) => void;

export function requestEditors(send: Send, window: string): void {
  send({ type: BRIDGE_COMMANDS.REQUEST, channel: CHANNELS.EDITOR, action: EDITOR_ACTIONS.LIST, window });
}

export function requestOpenEditor(send: Send, window: string, path: string): void {
  send({
    type: BRIDGE_COMMANDS.REQUEST,
    channel: CHANNELS.EDITOR,
    action: EDITOR_ACTIONS.OPEN,
    window,
    payload: { path }
  });
}

export function requestCloseEditor(send: Send, window: string, path: string): void {
  send({
    type: BRIDGE_COMMANDS.REQUEST,
    channel: CHANNELS.EDITOR,
    action: EDITOR_ACTIONS.CLOSE,
    window,
    payload: { path }
  });
}

export function requestEditorFocus(send: Send, window: string, path: string): void {
  send({
    type: BRIDGE_COMMANDS.REQUEST,
    channel: CHANNELS.EDITOR,
    action: EDITOR_ACTIONS.FOCUS,
    window,
    payload: { path }
  });
}

export function refreshEditors(send: Send): void {
  for (const window of useOpenEditors.getState().editors.keys()) {
    requestEditors(send, window);
  }
}

export function requestSaveEditor(send: Send, window: string, path: string, content: string): void {
  send({
    type: BRIDGE_COMMANDS.REQUEST,
    channel: CHANNELS.EDITOR,
    action: EDITOR_ACTIONS.SAVE,
    window,
    payload: { path, content }
  });
}

export function requestEditorTokens(send: Send, window: string, path: string): void {
  send({
    type: BRIDGE_COMMANDS.REQUEST,
    channel: CHANNELS.EDITOR,
    action: EDITOR_ACTIONS.TOKENS,
    window,
    payload: { path }
  });
}

export function requestFormatEditor(send: Send, window: string, path: string, content: string): void {
  send({
    type: BRIDGE_COMMANDS.REQUEST,
    channel: CHANNELS.EDITOR,
    action: EDITOR_ACTIONS.FORMAT,
    window,
    payload: { path, content }
  });
}

export function requestEditorHover(
  send: Send,
  window: string,
  path: string,
  line: number,
  character: number
): void {
  send({
    type: BRIDGE_COMMANDS.REQUEST,
    channel: CHANNELS.EDITOR,
    action: EDITOR_ACTIONS.HOVER,
    window,
    payload: { path, line, character }
  });
}

export function onEditors(event: EditorsEvent, send: Send): void {
  const { window, editors } = event;
  useOpenEditors.getState().setFor(window, editors);
  mirrorActiveEditor(send, window, editors);
}

function mirrorActiveEditor(send: Send, window: string, editors: EditorsEvent['editors']): void {
  const session = useEditorSession.getState();
  const phoneActive = session.active[window] ?? null;
  if (phoneActive && session.dirty[editorKey(window, phoneActive)]) {
    return;
  }
  const active = editors.find((editor) => editor.active)?.path ?? null;
  if (active) {
    if (active !== phoneActive) {
      session.setActive(window, active);
    }
    if (!useEditorContent.getState().contents.get(editorKey(window, active))) {
      requestOpenEditor(send, window, active);
    }
    return;
  }
  const open = new Set(editors.map((editor) => editor.path));
  if (phoneActive && !open.has(phoneActive)) {
    session.setActive(window, null);
    returnToFilesList();
  }
}

export function onEditorOpened(event: EditorOpenedEvent): void {
  useEditorContent.getState().setContent(event.window, event.content);
}

export function onEditorSaved(event: EditorSavedEvent): void {
  useEditorContent.getState().setContent(event.window, event.content);
  useEditorSession.getState().clearFile(event.window, event.content.path);
}

export function onEditorTokens(event: EditorTokensEvent): void {
  useEditorTokens.getState().setTokens(event.window, event.tokens);
}

export function onEditorFormatted(event: EditorFormattedEvent): void {
  useEditorContent.getState().setContent(event.window, event.content);
  useEditorSession.getState().setDirty(event.window, event.content.path, true);
}

export function requestEditorCompletions(
  send: Send,
  window: string,
  path: string,
  content: string,
  line: number,
  character: number,
  requestId: number
): void {
  send({
    type: BRIDGE_COMMANDS.REQUEST,
    channel: CHANNELS.EDITOR,
    action: EDITOR_ACTIONS.COMPLETIONS,
    window,
    payload: { path, content, line, character, requestId }
  });
}

export function requestEditorSignature(
  send: Send,
  window: string,
  path: string,
  content: string,
  line: number,
  character: number
): void {
  send({
    type: BRIDGE_COMMANDS.REQUEST,
    channel: CHANNELS.EDITOR,
    action: EDITOR_ACTIONS.SIGNATURE,
    window,
    payload: { path, content, line, character }
  });
}

export function onEditorHover(event: EditorHoverEvent): void {
  useEditorHover.getState().show(event.hover.contents);
}

export function onEditorCompletions(event: EditorCompletionsEvent): void {
  useEditorCompletions.getState().setResult(event.completions);
}

export function onEditorSignature(event: EditorSignatureEvent): void {
  const signature = event.signature;
  if (signature.label) {
    useEditorSignature.getState().show(signature);
  } else {
    useEditorSignature.getState().clear();
  }
}
