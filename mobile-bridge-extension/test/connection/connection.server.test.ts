import { beforeEach, describe, expect, it, vi } from 'vitest';

const hoisted = vi.hoisted(() => ({ servers: [] as Array<{ options: unknown; close: () => void }> }));

vi.mock('ws', async () => {
  const { EventEmitter } = await import('events');
  class WebSocket {
    static OPEN = 1;
  }
  class WebSocketServer extends EventEmitter {
    close = vi.fn();
    constructor(public options: unknown) {
      super();
      hoisted.servers.push(this as never);
    }
  }
  return { WebSocket, WebSocketServer };
});

import { EventEmitter } from 'events';
import { ConnectionServer } from '../../src/features/connection/connection.server';
import { MessageRouter } from '../../src/features/connection/message-router';
import { ConfigService } from '../../src/common/services/config.service';

const config = { connection: { host: '127.0.0.1', port: 4599 } } as ConfigService;

function lastServer() {
  return hoisted.servers[hoisted.servers.length - 1] as unknown as EventEmitter & {
    options: { host: string; port: number };
    close: ReturnType<typeof vi.fn>;
  };
}

function fakeSocket(readyState = 1) {
  const sock = new EventEmitter() as EventEmitter & {
    readyState: number;
    send: ReturnType<typeof vi.fn>;
    terminate: ReturnType<typeof vi.fn>;
    close: ReturnType<typeof vi.fn>;
  };
  sock.readyState = readyState;
  sock.send = vi.fn();
  sock.terminate = vi.fn();
  sock.close = vi.fn();
  return sock;
}

describe('ConnectionServer', () => {
  beforeEach(() => {
    hoisted.servers.length = 0;
  });

  it('reports config host and port before it starts', () => {
    const server = new ConnectionServer(new MessageRouter(), config);
    expect(server.running).toBe(false);
    expect(server.host).toBe('127.0.0.1');
    expect(server.port).toBe(4599);
  });

  it('binds the requested port and marks itself running', () => {
    const server = new ConnectionServer(new MessageRouter(), config);
    server.start(6000);
    expect(server.running).toBe(true);
    expect(server.port).toBe(6000);
    expect(lastServer().options).toEqual({ host: '127.0.0.1', port: 6000 });
  });

  it('does not create a second server when already started', () => {
    const server = new ConnectionServer(new MessageRouter(), config);
    server.start();
    server.start();
    expect(hoisted.servers).toHaveLength(1);
  });

  it('stops, closes the server and resets running state', () => {
    const server = new ConnectionServer(new MessageRouter(), config);
    server.start();
    const closed = lastServer().close;
    server.stop();
    expect(closed).toHaveBeenCalledOnce();
    expect(server.running).toBe(false);
  });

  it('routes incoming socket messages through the router', () => {
    const router = new MessageRouter();
    const route = vi.spyOn(router, 'route').mockResolvedValue();
    const server = new ConnectionServer(router, config);
    server.start();

    const sock = fakeSocket();
    lastServer().emit('connection', sock);
    sock.emit('message', Buffer.from('{"channel":"git","action":"status"}'));

    expect(route).toHaveBeenCalledOnce();
    expect(route.mock.calls[0][0]).toBe('{"channel":"git","action":"status"}');
  });

  it('discards the dead server and surfaces the failure instead of only logging', () => {
    const server = new ConnectionServer(new MessageRouter(), config);
    const failures: string[] = [];
    server.onError((reason) => failures.push(reason));
    server.start();
    expect(server.running).toBe(true);

    lastServer().emit('error', new Error('permission denied'));

    expect(server.running).toBe(false);
    expect(server.lastError).toBe('permission denied');
    expect(failures).toEqual(['permission denied']);
  });

  it('treats EADDRINUSE as a bind conflict, not a surfaced failure', () => {
    const server = new ConnectionServer(new MessageRouter(), config);
    const failures: string[] = [];
    let conflicts = 0;
    server.onError((reason) => failures.push(reason));
    server.onBindConflict = () => {
      conflicts += 1;
    };
    server.start();

    lastServer().emit('error', Object.assign(new Error('address in use'), { code: 'EADDRINUSE' }));

    expect(conflicts).toBe(1);
    expect(failures).toEqual([]);
    expect(server.lastError).toBeUndefined();
    expect(server.running).toBe(false);
  });

  it('can rebind after a failure and clears the error once listening', () => {
    const server = new ConnectionServer(new MessageRouter(), config);
    server.start();
    lastServer().emit('error', new Error('nope'));
    expect(server.lastError).toBe('nope');

    server.start();

    expect(hoisted.servers).toHaveLength(2);
    lastServer().emit('listening');
    expect(server.running).toBe(true);
    expect(server.lastError).toBeUndefined();
  });

  it('broadcasts to an attached relay target even with no connected clients', () => {
    const server = new ConnectionServer(new MessageRouter(), config);
    const sent: unknown[] = [];
    const hubPipe = { id: 'hub', send: (m: unknown) => sent.push(m), close: vi.fn() };

    server.attachRelay(hubPipe);
    server.broadcast({ channel: 'terminal', event: 'created', payload: { status: 'success' } });

    expect(sent).toEqual([{ channel: 'terminal', event: 'created', payload: { status: 'success' } }]);
  });

  it('stops sending to a detached relay target', () => {
    const server = new ConnectionServer(new MessageRouter(), config);
    const sent: unknown[] = [];
    const hubPipe = { id: 'hub', send: (m: unknown) => sent.push(m), close: vi.fn() };

    server.attachRelay(hubPipe);
    server.detachRelay(hubPipe);
    server.broadcast({ channel: 'terminal', event: 'exit', payload: { sessionId: 't1' } });

    expect(sent).toEqual([]);
  });

  it('broadcasts only to open sockets', () => {
    const server = new ConnectionServer(new MessageRouter(), config);
    server.start();

    const open = fakeSocket(1);
    const closed = fakeSocket(0);
    lastServer().emit('connection', open);
    lastServer().emit('connection', closed);

    server.broadcast({ channel: 'git', event: 'status', payload: [] });

    expect(open.send).toHaveBeenCalledOnce();
    expect(closed.send).not.toHaveBeenCalled();
  });
});
