import { terminalViewportSize } from '../../src/features/connection/presentation/ConnectionProvider/useTerminalViewport';
import { theme } from '../../src/common/theme';

const chrome = theme.layout.controlHeight + theme.layout.keyBarHeight;

describe('terminalViewportSize', () => {
  it('uses the full screen width so cols scale with the device', () => {
    const a = terminalViewportSize({ width: 390, height: 844 }, { top: 0, bottom: 0 });
    const b = terminalViewportSize({ width: 430, height: 932 }, { top: 0, bottom: 0 });
    expect(a.width).toBe(390);
    expect(b.width).toBe(430);
  });

  it('reserves header + key bar height from the render area', () => {
    const v = terminalViewportSize({ width: 390, height: 844 }, { top: 0, bottom: 0 });
    expect(v.height).toBe(844 - chrome);
  });

  it('subtracts safe-area insets too', () => {
    const v = terminalViewportSize({ width: 390, height: 844 }, { top: 59, bottom: 34 });
    expect(v.height).toBe(844 - 59 - 34 - chrome);
  });

  it('never returns a negative height', () => {
    const v = terminalViewportSize({ width: 390, height: 20 }, { top: 59, bottom: 34 });
    expect(v.height).toBe(0);
  });
});
