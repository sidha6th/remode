import { StyleSheet } from 'react-native';
import { Rect } from '../../types/connection.types';

const OFFSCREEN_X = -10000;

export const styles = StyleSheet.create({
  root: {
    flex: 1
  }
});

export function viewportStyle(rect: Rect, visible: boolean) {
  return {
    position: 'absolute' as const,
    left: rect.x,
    top: rect.y,
    width: rect.width,
    height: rect.height,
    opacity: visible ? 1 : 0
  };
}

export function hiddenStyle(size: { width: number; height: number }) {
  return {
    position: 'absolute' as const,
    left: OFFSCREEN_X,
    top: 0,
    width: size.width,
    height: size.height,
    opacity: 0
  };
}
