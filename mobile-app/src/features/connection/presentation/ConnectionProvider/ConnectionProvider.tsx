import React, { ReactNode } from 'react';
import { View } from 'react-native';
import { ConnectionContext } from '../../context/connection.context';
import { useConnectionProvider } from './useConnectionProvider';
import { useTerminalViewport } from './useTerminalViewport';
import { styles, viewportStyle, hiddenStyle } from './ConnectionProvider.styles';
import { SocketBridge } from '../SocketBridge/SocketBridge';
import { TerminalOverlay } from '../TerminalOverlay/TerminalOverlay';
import { useTerminalSlot } from '../../controllers/terminal-slot.store';

export interface ConnectionProviderProps {
  children: ReactNode;
}

export function ConnectionProvider({ children }: ConnectionProviderProps) {
  const { viewRef, html, onEvent, send } = useConnectionProvider();
  const open = useTerminalSlot((state) => state.open);
  const rect = useTerminalSlot((state) => state.rect);
  const viewport = useTerminalViewport();

  return (
    <ConnectionContext.Provider value={{ send }}>
      <View style={styles.root}>
        {children}
        {open ? <TerminalOverlay /> : null}
        <View
          style={open && rect ? viewportStyle(rect) : hiddenStyle(viewport)}
          pointerEvents={open ? 'auto' : 'none'}
        >
          <SocketBridge ref={viewRef} html={html} onEvent={onEvent} />
        </View>
      </View>
    </ConnectionContext.Provider>
  );
}
