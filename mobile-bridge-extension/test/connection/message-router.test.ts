import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MessageRouter } from '../../src/features/connection/message-router';
import { IClientSession, IMessageHandler, OutboundMessage } from '../../src/common/types';

function makeClient(): IClientSession & { sent: OutboundMessage[] } {
  const sent: OutboundMessage[] = [];
  return { id: 'c1', sent, send: (m: OutboundMessage) => sent.push(m), close: vi.fn() };
}

describe('MessageRouter', () => {
  let router: MessageRouter;

  beforeEach(() => {
    router = new MessageRouter();
  });

  it('routes a message to the handler registered for its channel', async () => {
    const handle = vi.fn();
    const handler: IMessageHandler = { channel: 'terminal', handle };
    router.register(handler);

    const client = makeClient();
    await router.route(JSON.stringify({ id: '1', channel: 'terminal', action: 'list' }), client);

    expect(handle).toHaveBeenCalledOnce();
    expect(handle.mock.calls[0][0]).toMatchObject({ channel: 'terminal', action: 'list' });
  });

  it('silently drops a malformed message', async () => {
    const client = makeClient();
    await router.route('not-json', client);
    expect(client.sent).toHaveLength(0);
  });

  it('replies with an error for an unknown channel', async () => {
    const client = makeClient();
    await router.route(JSON.stringify({ id: '9', channel: 'ghost', action: 'x' }), client);
    expect(client.sent[0]).toEqual({
      id: '9',
      channel: 'ghost',
      event: 'error',
      error: 'Unknown channel: ghost'
    });
  });
});
