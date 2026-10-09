import { useTerminalSlot } from '../../src/features/connection/controllers/terminal-slot.store';

describe('terminal slot store', () => {
  beforeEach(() => {
    useTerminalSlot.setState({ sessionId: null, terminalId: null, rect: null, visible: false });
  });

  it('opens a terminal under a session and marks it visible', () => {
    useTerminalSlot.getState().openTerminal('w1', 't1');
    expect(useTerminalSlot.getState()).toMatchObject({ sessionId: 'w1', terminalId: 't1', visible: true });
  });

  it('toggles visibility without moving or detaching (geometry + session kept)', () => {
    useTerminalSlot.getState().openTerminal('w1', 't1');
    useTerminalSlot.getState().setRect({ x: 1, y: 2, width: 3, height: 4 });
    useTerminalSlot.getState().setVisible(false);
    expect(useTerminalSlot.getState()).toMatchObject({
      sessionId: 'w1',
      terminalId: 't1',
      rect: { x: 1, y: 2, width: 3, height: 4 },
      visible: false
    });
  });

  it('closes and clears the active terminal', () => {
    useTerminalSlot.getState().openTerminal('w1', 't1');
    useTerminalSlot.getState().close();
    expect(useTerminalSlot.getState()).toMatchObject({
      sessionId: null,
      terminalId: null,
      rect: null,
      visible: false
    });
  });

  it('stores the measured viewport rect', () => {
    useTerminalSlot.getState().setRect({ x: 1, y: 2, width: 3, height: 4 });
    expect(useTerminalSlot.getState().rect).toEqual({ x: 1, y: 2, width: 3, height: 4 });
  });
});
