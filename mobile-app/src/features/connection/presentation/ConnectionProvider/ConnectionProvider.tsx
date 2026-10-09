import React, { ReactNode, useMemo } from 'react';
import { View } from 'react-native';
import { ConnectionContext } from '../../context/connection.context';
import { useConnectionProvider } from './useConnectionProvider';
import { useTerminalViewport } from './useTerminalViewport';
import { styles, viewportStyle, hiddenStyle } from './ConnectionProvider.styles';
import { SocketBridge } from '../SocketBridge/SocketBridge';
import { useTerminalSlot } from '../../controllers/terminal-slot.store';

export interface ConnectionProviderProps {
  children: ReactNode;
}

export function ConnectionProvider({ children }: ConnectionProviderProps) {
  const { viewRef, html, onEvent, send } = useConnectionProvider();
  const rect = useTerminalSlot((state) => state.rect);
  const visible = useTerminalSlot((state) => state.visible);
  const viewport = useTerminalViewport();
  const api = useMemo(() => ({ send }), [send]);
  const onScreen = rect != null && visible;

  return (
    <ConnectionContext.Provider value={api}>
      <View style={styles.root}>
        {children}
        <View
          style={rect ? viewportStyle(rect, visible) : hiddenStyle(viewport)}
          pointerEvents={onScreen ? 'auto' : 'none'}
        >
          <SocketBridge ref={viewRef} html={html} onEvent={onEvent} />
        </View>
      </View>
    </ConnectionContext.Provider>
  );
}
