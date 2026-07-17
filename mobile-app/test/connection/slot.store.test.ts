import { useTerminalSlot } from '../../src/features/connection/controllers/terminal-slot.store';

describe('terminal slot store', () => {
  beforeEach(() => {
    useTerminalSlot.setState({ open: false, sessionId: null, terminalId: null, rect: null });
  });

  it('opens a terminal under a session', () => {
    useTerminalSlot.getState().openTerminal('w1', 't1');
    expect(useTerminalSlot.getState()).toMatchObject({ open: true, sessionId: 'w1', terminalId: 't1' });
  });

  it('closes and clears the active terminal', () => {
    useTerminalSlot.getState().openTerminal('w1', 't1');
    useTerminalSlot.getState().close();
    expect(useTerminalSlot.getState()).toMatchObject({ open: false, terminalId: null });
  });

  it('stores the measured viewport rect', () => {
    useTerminalSlot.getState().setRect({ x: 1, y: 2, width: 3, height: 4 });
    expect(useTerminalSlot.getState().rect).toEqual({ x: 1, y: 2, width: 3, height: 4 });
  });
});
