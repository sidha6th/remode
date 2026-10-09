import { MutableRefObject } from 'react';
import WebView from 'react-native-webview';
import { requestGitContent } from '../../connection/helpers/git-events';
import { navigationRef } from '../../../navigation/navigation-ref';
import { SOURCE_CONTROL_ROUTES } from '../../../navigation/routes';
import { DIFF_COMMANDS } from '../constants/diff.constants';
import { GitContentPayload } from '../../../common/types';
import { useGitContentStore } from '../controllers/git-content.store';
import { useGitTreeStore } from '../controllers/git-tree.store';

function popIfOnDiff(): void {
  if (navigationRef.isReady() && navigationRef.getCurrentRoute()?.name === SOURCE_CONTROL_ROUTES.DIFF) {
    navigationRef.goBack();
  }
}

type Send = Parameters<typeof requestGitContent>[0];

export interface DiffSyncParams {
  webRef: MutableRefObject<WebView | null>;
  actedPos: MutableRefObject<number | null>;
  key: string;
  sessionId: string;
  root: string;
  path: string;
  staged: boolean;
  send: Send;
}

export function subscribeDiffUpdates(params: DiffSyncParams): () => void {
  const { webRef, actedPos, key, sessionId, root, path, staged, send } = params;
  let lastOriginal: string | null = null;
  let lastModified: string | null = null;
  let lastTree = useGitTreeStore.getState().trees.get(sessionId);

  const pushContent = (content: GitContentPayload): void => {
    if (content.original.text === lastOriginal && content.modified.text === lastModified) {
      return;
    }
    lastOriginal = content.original.text;
    lastModified = content.modified.text;
    if (content.original.text === content.modified.text) {
      popIfOnDiff();
      return;
    }
    webRef.current?.postMessage(
      JSON.stringify({
        type: DIFF_COMMANDS.UPDATE,
        original: content.original.text,
        modified: content.modified.text,
        focusPos: actedPos.current
      })
    );
    actedPos.current = null;
  };

  const unsubContent = useGitContentStore.subscribe((state) => {
    const content = state.contents.get(key);
    if (content) {
      pushContent(content);
    }
  });
  const unsubTree = useGitTreeStore.subscribe((state) => {
    const tree = state.trees.get(sessionId);
    if (tree && tree !== lastTree) {
      lastTree = tree;
      requestGitContent(send, sessionId, root, path, staged);
    }
  });

  return () => {
    unsubContent();
    unsubTree();
  };
}
