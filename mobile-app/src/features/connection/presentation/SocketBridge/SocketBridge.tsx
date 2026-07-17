import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { styles } from './SocketBridge.styles';
import { BridgeCommand } from '../../types/bridge.types';
import { serializeCommand } from '../../helpers/bridge';

export interface SocketBridgeHandle {
  send(command: BridgeCommand): void;
}

export interface SocketBridgeProps {
  html: string;
  onEvent: (raw: string) => void;
}

export const SocketBridge = forwardRef<SocketBridgeHandle, SocketBridgeProps>(function SocketBridge(
  { html, onEvent },
  ref
) {
  const webRef = useRef<WebView>(null);

  useImperativeHandle(ref, () => ({
    send: (command) => webRef.current?.postMessage(serializeCommand(command))
  }));

  const handleMessage = (event: WebViewMessageEvent) => {
    onEvent(event.nativeEvent.data);
  };

  return (
    <WebView
      ref={webRef}
      source={{ html }}
      onMessage={handleMessage}
      originWhitelist={['*']}
      style={styles.web}
      keyboardDisplayRequiresUserAction={false}
      hideKeyboardAccessoryView
      setBuiltInZoomControls={false}
      scrollEnabled={false}
      overScrollMode="never"
      automaticallyAdjustContentInsets={false}
    />
  );
});
