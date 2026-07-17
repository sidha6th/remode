import { describe, expect, it, vi } from 'vitest';

vi.mock('ws', () => ({ WebSocket: class { static OPEN = 1; } }));

import { ClientSession } from '../../src/features/connection/client-session';
import { OutboundMessage } from '../../src/common/types';

function socket(readyState: number) {
  return { readyState, send: vi.fn(), close: vi.fn() };
}

const message: OutboundMessage = { channel: 'git', event: 'status', payload: [] };

describe('ClientSession', () => {
  it('assigns a client-prefixed id', () => {
    expect(new ClientSession(socket(1) as never).id).toMatch(/^client_/);
  });

  it('sends serialized messages when the socket is open', () => {
    const sock = socket(1);
    new ClientSession(sock as never).send(message);
    expect(sock.send).toHaveBeenCalledWith(JSON.stringify(message));
  });

  it('drops sends when the socket is not open', () => {
    const sock = socket(0);
    new ClientSession(sock as never).send(message);
    expect(sock.send).not.toHaveBeenCalled();
  });

  it('closes the underlying socket', () => {
    const sock = socket(1);
    new ClientSession(sock as never).close();
    expect(sock.close).toHaveBeenCalledOnce();
  });
});
