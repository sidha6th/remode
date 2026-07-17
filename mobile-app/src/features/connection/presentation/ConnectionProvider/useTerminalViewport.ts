import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../../../../common/theme';

export interface TerminalViewport {
  width: number;
  height: number;
}

export function terminalViewportSize(
  window: { width: number; height: number },
  insets: { top: number; bottom: number }
): TerminalViewport {
  const chrome = insets.top + insets.bottom + theme.layout.controlHeight + theme.layout.keyBarHeight;
  return {
    width: window.width,
    height: Math.max(0, window.height - chrome)
  };
}

export function useTerminalViewport(): TerminalViewport {
  return terminalViewportSize(useWindowDimensions(), useSafeAreaInsets());
}
