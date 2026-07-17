import { useCallback, useMemo, useRef } from 'react';
import { buildTerminalHtml } from '../../../terminal/webview/terminal-html';
import { terminalHtmlConfig } from '../../../terminal/helpers/terminal-config';
import { BridgeCommand } from '../../types/bridge.types';
import { SocketBridgeHandle } from '../SocketBridge/SocketBridge';
import { useSocketEvents } from './useSocketEvents';

export function useConnectionProvider() {
  const viewRef = useRef<SocketBridgeHandle>(null);
  const html = useMemo(() => buildTerminalHtml(terminalHtmlConfig), []);

  const send = useCallback((command: BridgeCommand) => viewRef.current?.send(command), []);
  const onEvent = useSocketEvents(send);

  return { viewRef, html, onEvent, send };
}
