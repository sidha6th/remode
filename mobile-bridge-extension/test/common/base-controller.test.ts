import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BaseController } from '../../src/common/core/base-controller';
import {
  ActionHandler,
  IBroadcaster,
  IClientSession,
  InboundMessage,
  OutboundMessage
} from '../../src/common/types';

function makeClient(): IClientSession & { sent: OutboundMessage[] } {
  const sent: OutboundMessage[] = [];
  return {
    id: 'client_1',
    sent,
    send: (message: OutboundMessage) => sent.push(message),
    close: vi.fn()
  };
}

function makeBroadcaster(): IBroadcaster & { broadcasted: OutboundMessage[] } {
  const broadcasted: OutboundMessage[] = [];
  return {
    broadcasted,
    broadcast: (message: OutboundMessage) => broadcasted.push(message),
    sendTo: vi.fn()
  };
}

class TestController extends BaseController {
  readonly channel = 'test';
  protected readonly actions: Record<string, ActionHandler> = {
    ok: this.onOk,
    boom: this.onBoom
  };

  private onOk(message: InboundMessage, client: IClientSession): void {
    client.send(this.response(message, 'done', { value: 1 }));
  }

  private onBoom(): void {
    throw new Error('kaput');
  }

  fire(event: string, payload: unknown): void {
    this.emit(event, payload);
  }
}

function message(action: string): InboundMessage {
  return { id: 'm1', channel: 'test', action, payload: undefined };
}

describe('BaseController', () => {
  let broadcaster: ReturnType<typeof makeBroadcaster>;
  let controller: TestController;

  beforeEach(() => {
    broadcaster = makeBroadcaster();
    controller = new TestController(broadcaster);
  });

  it('dispatches a known action and sends its response', async () => {
    const client = makeClient();
    await controller.handle(message('ok'), client);
    expect(client.sent).toEqual([{ id: 'm1', channel: 'test', event: 'done', payload: { value: 1 } }]);
  });

  it('sends an error response for an unknown action', async () => {
    const client = makeClient();
    await controller.handle(message('missing'), client);
    expect(client.sent[0]).toEqual({
      id: 'm1',
      channel: 'test',
      event: 'error',
      error: 'Unknown action: missing'
    });
  });

  it('catches a throwing action and sends the error message', async () => {
    const client = makeClient();
    await controller.handle(message('boom'), client);
    expect(client.sent[0]).toMatchObject({ channel: 'test', event: 'error', error: 'kaput' });
  });

  it('emit() broadcasts on the controller channel', () => {
    controller.fire('changed', { a: 1 });
    expect(broadcaster.broadcasted).toEqual([{ channel: 'test', event: 'changed', payload: { a: 1 } }]);
  });
});
