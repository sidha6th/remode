import { useCallback, useEffect, useMemo, useRef } from 'react';
import WebView, { WebViewMessageEvent } from 'react-native-webview';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useConnection } from '../../../connection/context/connection.context';
import { requestEditors } from '../../../connection/helpers/editor-events';
import { EditorSummary } from '../../../../common/types';
import { FilesStackParamList } from '../../../../navigation/routes';
import { editorKey, useEditorContent } from '../../controllers/editor-content.store';
import { useEditorSession } from '../../controllers/editor-session.store';
import { useOpenEditors } from '../../controllers/open-editors.store';
import { buildEditorHtml } from '../../webview/editor-html';
import { editorNotice } from '../../helpers/editor-notice';
import { confirmLeaveUnsaved } from '../../helpers/confirm-unsaved';
import { useEditorHover } from '../../controllers/editor-hover.store';
import { useEditorSignature } from '../../controllers/editor-signature.store';
import { subscribeEditorLoads } from './editor-sync';
import { closeTab, formatActive, handleEditorMessage, saveActive, selectTab } from './editor-actions';

const EMPTY: EditorSummary[] = [];

export function useEditor(sessionId: string) {
  const { send } = useConnection();
  const navigation = useNavigation<NativeStackNavigationProp<FilesStackParamList>>();
  const webRef = useRef<WebView>(null);
  const htmlRef = useRef<string | null>(null);
  const pending = useRef<string | null>(null);

  const editors = useOpenEditors((state) => state.editors.get(sessionId)) ?? EMPTY;
  const active = useEditorSession((state) => state.active[sessionId] ?? null);
  const dirty = useEditorSession((state) => state.dirty);
  const content = useEditorContent((state) =>
    active ? state.contents.get(editorKey(sessionId, active)) : undefined
  );

  if (content && !content.binary && !content.tooLarge && htmlRef.current === null) {
    htmlRef.current = buildEditorHtml(content);
  }

  useEffect(() => {
    requestEditors(send, sessionId);
    const unsub = subscribeEditorLoads({ webRef, sessionId, send });
    const guard = navigation.addListener('beforeRemove', (event) => {
      const session = useEditorSession.getState();
      const anyDirty = (useOpenEditors.getState().editors.get(sessionId) ?? []).some(
        (editor) => session.dirty[editorKey(sessionId, editor.path)] || editor.dirty
      );
      if (!anyDirty) {
        return;
      }
      event.preventDefault();
      confirmLeaveUnsaved(() => navigation.dispatch(event.data.action));
    });
    return () => {
      unsub();
      guard();
    };
  }, [navigation, sessionId, send]);

  const tabs = useMemo(
    () => editors.map((editor) => ({ ...editor, dirty: editor.dirty || !!dirty[editorKey(sessionId, editor.path)] })),
    [editors, dirty, sessionId]
  );
  const activeDirty = tabs.find((tab) => tab.path === active)?.dirty ?? false;

  const hover = useEditorHover((state) => state.contents);
  const signature = useEditorSignature((state) => state.signature);
  const onSelect = useCallback((path: string) => selectTab(send, webRef, pending, sessionId, path), [send, sessionId]);
  const onClose = useCallback((path: string) => closeTab(send, webRef, sessionId, path), [send, sessionId]);
  const onSave = useCallback(() => saveActive(webRef, sessionId), [sessionId]);
  const onFormat = useCallback(() => formatActive(webRef, sessionId), [sessionId]);
  const dismissHover = useCallback(() => useEditorHover.getState().clear(), []);
  const onMessage = useCallback(
    (event: WebViewMessageEvent) => handleEditorMessage(send, pending, sessionId, event.nativeEvent.data),
    [send, sessionId]
  );

  return {
    webRef,
    tabs,
    active,
    notice: editorNotice(active, content),
    activeDirty,
    hover,
    signature,
    html: htmlRef.current,
    onSelect,
    onClose,
    onSave,
    onFormat,
    dismissHover,
    onMessage
  };
}
