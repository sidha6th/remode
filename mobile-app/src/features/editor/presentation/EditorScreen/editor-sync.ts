import { RefObject } from 'react';
import WebView from 'react-native-webview';
import { requestEditorTokens } from '../../../connection/helpers/editor-events';
import { BridgeCommand } from '../../../connection/types/bridge.types';
import { EDITOR_CMD } from '../../constants/editor.constants';
import { editorKey, useEditorContent } from '../../controllers/editor-content.store';
import { useEditorSession } from '../../controllers/editor-session.store';
import { useEditorTokens } from '../../controllers/editor-tokens.store';
import { useEditorCompletions } from '../../controllers/editor-completions.store';
import { useEditorSignature } from '../../controllers/editor-signature.store';
import { useEditorReveal } from '../../controllers/editor-reveal.store';
import { useEditorHighlights } from '../../controllers/editor-highlights.store';

interface SyncArgs {
  webRef: RefObject<WebView | null>;
  sessionId: string;
  send: (command: BridgeCommand) => void;
}

export function subscribeEditorLoads({ webRef, sessionId, send }: SyncArgs): () => void {
  let lastPath: string | null = null;
  let lastContent: unknown = null;
  let lastTokens: unknown = null;
  let lastHighlights: unknown = null;

  function post(message: object): void {
    webRef.current?.postMessage(JSON.stringify(message));
  }

  function loadActive(path: string, text: string): void {
    post({ type: EDITOR_CMD.LOAD, path, text });
    requestEditorTokens(send, sessionId, path);
    lastTokens = null;
    lastHighlights = null;
  }

  function postHighlights(path: string): void {
    const ranges = useEditorHighlights.getState().highlights[editorKey(sessionId, path)];
    if (ranges !== lastHighlights) {
      post({ type: EDITOR_CMD.HIGHLIGHTS, ranges: ranges ?? [] });
      lastHighlights = ranges;
    }
  }

  function postTokens(path: string): void {
    const key = editorKey(sessionId, path);
    const tokens = useEditorTokens.getState().tokens.get(key);
    const dirty = useEditorSession.getState().dirty[key];
    if (tokens && !dirty && tokens !== lastTokens) {
      post({ type: EDITOR_CMD.TOKENS, path, tokenTypes: tokens.tokenTypes, data: tokens.data });
      lastTokens = tokens;
    }
  }

  function postReveal(path: string): void {
    const reveal = useEditorReveal.getState().reveals[editorKey(sessionId, path)];
    if (reveal) {
      post({ type: EDITOR_CMD.REVEAL, line: reveal.line, from: reveal.from, to: reveal.to });
      useEditorReveal.getState().clear(sessionId, path);
    }
  }

  function reconcile(): void {
    const session = useEditorSession.getState();
    const active = session.active[sessionId] ?? null;
    const content = active ? useEditorContent.getState().contents.get(editorKey(sessionId, active)) : undefined;
    if (active !== lastPath) {
      useEditorSignature.getState().clear();
    }
    if (active && content && !content.binary && !content.tooLarge) {
      if (active !== lastPath || content !== lastContent) {
        const draft = session.drafts[editorKey(sessionId, active)];
        loadActive(active, draft !== undefined && active !== lastPath ? draft : content.content);
      }
      postTokens(active);
      postHighlights(active);
      postReveal(active);
    }
    lastPath = active;
    lastContent = content;
  }

  let lastResult: unknown = null;
  function postCompletions(): void {
    const result = useEditorCompletions.getState().result;
    if (result && result !== lastResult) {
      lastResult = result;
      webRef.current?.postMessage(
        JSON.stringify({ type: EDITOR_CMD.COMPLETIONS_RESULT, requestId: result.requestId, items: result.items })
      );
    }
  }

  const unsubContent = useEditorContent.subscribe(reconcile);
  const unsubSession = useEditorSession.subscribe(reconcile);
  const unsubTokens = useEditorTokens.subscribe(reconcile);
  const unsubReveal = useEditorReveal.subscribe(reconcile);
  const unsubHighlights = useEditorHighlights.subscribe(reconcile);
  const unsubCompletions = useEditorCompletions.subscribe(postCompletions);
  return () => {
    unsubContent();
    unsubSession();
    unsubTokens();
    unsubReveal();
    unsubHighlights();
    unsubCompletions();
  };
}
