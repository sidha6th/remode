import { useSocketManager } from '../../src/features/connection/controllers/socket-manager.store';
import { BridgeCommand } from '../../src/features/connection/types/bridge.types';

describe('socket manager', () => {
  let sent: BridgeCommand[];

  beforeEach(() => {
    jest.useFakeTimers();
    sent = [];
    useSocketManager.getState().disconnect();
    useSocketManager.setState({ status: 'idle', attempt: 0, nextRetryAt: null, error: null });
    useSocketManager.getState().bind((command) => sent.push(command));
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('connect moves to connecting and emits a connect command', () => {
    useSocketManager.getState().connect('ws://x');
    expect(useSocketManager.getState().status).toBe('connecting');
    expect(sent).toContainEqual({ type: 'connect', url: 'ws://x' });
  });

  it('onOpen marks connected and resets attempts', () => {
    useSocketManager.getState().connect('ws://x');
    useSocketManager.getState().onOpen();
    expect(useSocketManager.getState()).toMatchObject({ status: 'connected', attempt: 0 });
  });

  it('a non-user close schedules a backoff reconnect', () => {
    const s = useSocketManager.getState();
    s.connect('ws://x');
    s.onOpen();
    s.onClose();
    expect(useSocketManager.getState().status).toBe('reconnecting');
    expect(useSocketManager.getState().attempt).toBe(1);
    expect(useSocketManager.getState().nextRetryAt).not.toBeNull();
    sent.length = 0;
    jest.runOnlyPendingTimers();
    expect(sent).toContainEqual({ type: 'connect', url: 'ws://x' });
  });

  it('an explicit disconnect never reconnects', () => {
    const s = useSocketManager.getState();
    s.connect('ws://x');
    s.onOpen();
    s.disconnect();
    expect(useSocketManager.getState().status).toBe('disconnected');
    expect(sent).toContainEqual({ type: 'disconnect' });
    sent.length = 0;
    s.onClose();
    jest.runOnlyPendingTimers();
    expect(useSocketManager.getState().status).toBe('disconnected');
    expect(sent).toHaveLength(0);
  });

  it('gives up after the retry ceiling', () => {
    const s = useSocketManager.getState();
    s.connect('ws://x');
    s.onOpen();
    for (let i = 0; i < 10; i += 1) {
      s.onClose();
      jest.clearAllTimers();
    }
    expect(useSocketManager.getState()).toMatchObject({ status: 'reconnecting', attempt: 10 });
    s.onClose();
    expect(useSocketManager.getState().status).toBe('failed');
  });

  it('retryNow reconnects immediately and resets the backoff', () => {
    const s = useSocketManager.getState();
    s.connect('ws://x');
    s.onOpen();
    s.onClose();
    sent.length = 0;
    s.retryNow();
    expect(useSocketManager.getState()).toMatchObject({ status: 'connecting', attempt: 0 });
    expect(sent).toContainEqual({ type: 'connect', url: 'ws://x' });
  });
});
