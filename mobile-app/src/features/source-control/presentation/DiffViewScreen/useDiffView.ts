import { useCallback, useEffect, useRef } from 'react';
import WebView, { WebViewMessageEvent } from 'react-native-webview';
import { useConnection } from '../../../connection/context/connection.context';
import { requestGitContent } from '../../../connection/helpers/git-events';
import { useGitTreeStore } from '../../controllers/git-tree.store';
import { contentKey, useGitContentStore } from '../../controllers/git-content.store';
import { useDiffViewStore } from '../../controllers/diff-view.store';
import { DIFF_COMMANDS } from '../../constants/diff.constants';
import { applyHunk } from '../../helpers/apply-hunk';
import { subscribeDiffUpdates } from '../../helpers/diff-sync';
import { parseHunkMessage } from '../../helpers/hunk-content';
import { buildDiffHtml } from '../../webview/diff-html';

export function useDiffView(sessionId: string, root: string, path: string, staged: boolean) {
  const { send } = useConnection();
  const webRef = useRef<WebView>(null);
  const actedPos = useRef<number | null>(null);
  const htmlRef = useRef<string | null>(null);
  const key = contentKey(sessionId, root, path, staged);
  const content = useGitContentStore((state) => state.contents.get(key));
  const error = useGitTreeStore((state) => state.errors.get(sessionId));
  const clearError = useGitTreeStore((state) => state.clearError);
  const mode = useDiffViewStore((state) => state.mode);
  const toggleMode = useDiffViewStore((state) => state.toggleMode);

  if (content && htmlRef.current === null) {
    htmlRef.current = buildDiffHtml(content, useDiffViewStore.getState().mode);
  }

  useEffect(() => {
    requestGitContent(send, sessionId, root, path, staged);
    return subscribeDiffUpdates({ webRef, actedPos, key, sessionId, root, path, staged, send });
  }, []);

  const retry = useCallback(() => {
    clearError(sessionId);
    requestGitContent(send, sessionId, root, path, staged);
  }, [clearError, send, sessionId, root, path, staged]);

  const onToggle = useCallback(() => {
    toggleMode();
    webRef.current?.postMessage(
      JSON.stringify({ type: DIFF_COMMANDS.MODE, mode: useDiffViewStore.getState().mode })
    );
  }, [toggleMode]);

  const onMessage = useCallback(
    (event: WebViewMessageEvent) => {
      const message = parseHunkMessage(event.nativeEvent.data);
      if (!message || !content) {
        return;
      }
      actedPos.current = message.fromB;
      applyHunk(send, sessionId, content, message);
    },
    [send, sessionId, content]
  );

  return { webRef, content, error, retry, mode, onToggle, onMessage, html: htmlRef.current };
}
