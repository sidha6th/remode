import { requestOpenEditor } from '../../connection/helpers/editor-events';
import { BridgeCommand } from '../../connection/types/bridge.types';
import { useEditorSession } from '../controllers/editor-session.store';
import { EditorReveal, useEditorReveal } from '../controllers/editor-reveal.store';
import { EditorHighlight, useEditorHighlights } from '../controllers/editor-highlights.store';

type Send = (command: BridgeCommand) => void;

export function openInEditor(
  send: Send,
  window: string,
  path: string,
  reveal?: EditorReveal,
  highlights?: EditorHighlight[]
): void {
  requestOpenEditor(send, window, path);
  useEditorSession.getState().setActive(window, path);
  if (reveal) {
    useEditorReveal.getState().set(window, path, reveal);
  }
  if (highlights) {
    useEditorHighlights.getState().set(window, path, highlights);
  }
}
