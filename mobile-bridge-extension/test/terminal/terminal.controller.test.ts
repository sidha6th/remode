import { beforeEach, describe, expect, it, vi } from 'vitest';

interface FakePty {
  pid: number;
  dataListeners: Array<(data: string) => void>;
  exitListener?: (e: { exitCode: number }) => void;
  onData: (cb: (data: string) => void) => void;
  onExit: (cb: (e: { exitCode: number }) => void) => void;
  emitData: (data: string) => void;
  write: ReturnType<typeof vi.fn>;
  resize: ReturnType<typeof vi.fn>;
  kill: ReturnType<typeof vi.fn>;
}

const spawned: FakePty[] = [];

vi.mock('node-pty', () => ({
  spawn: vi.fn(() => {
    const fake: FakePty = {
      pid: 4242,
      dataListeners: [],
      onData(cb) {
        this.dataListeners.push(cb);
      },
      onExit(cb) {
        this.exitListener = cb;
      },
      emitData(data) {
        this.dataListeners.forEach((listener) => listener(data));
      },
      write: vi.fn(),
      resize: vi.fn(),
      kill: vi.fn()
    };
    spawned.push(fake);
    return fake;
  })
}));

import { spawn } from 'node-pty';
import { TerminalController } from '../../src/features/terminal/terminal.controller';
import { TerminalService } from '../../src/features/terminal/terminal.service';
import { ConfigService } from '../../src/common/services/config.service';
import { PresenceService } from '../../src/features/presence';
import { IBroadcaster, IClientSession, InboundMessage, OutboundMessage } from '../../src/common/types';

function makeClient(): IClientSession & { sent: OutboundMessage[] } {
  const sent: OutboundMessage[] = [];
  return { id: 'c1', sent, send: (m: OutboundMessage) => sent.push(m), close: vi.fn() };
}

function makeBroadcaster(): IBroadcaster & { broadcasted: OutboundMessage[] } {
  const broadcasted: OutboundMessage[] = [];
  return { broadcasted, broadcast: (m: OutboundMessage) => broadcasted.push(m), sendTo: vi.fn() };
}

function setup() {
  const broadcaster = makeBroadcaster();
  const service = new TerminalService();
  const config = { shell: '' } as ConfigService;
  const presence = { selfId: 'win_self' } as PresenceService;
  const presented: string[] = [];
  const presenter = { present: (session: { id: string }) => presented.push(session.id) };
  const controller = new TerminalController(broadcaster, service, config, presence, presenter);
  return { broadcaster, service, controller, presented };
}

function msg<T>(action: string, payload: T): InboundMessage<T> {
  return { id: 'm', channel: 'terminal', action, payload };
}

describe('TerminalController', () => {
  beforeEach(() => {
    spawned.length = 0;
  });

  it('creates a terminal and replies with its info', async () => {
    const { controller } = setup();
    const client = makeClient();
    await controller.handle(msg('create', { shell: '/bin/zsh', cols: 100, rows: 40, name: 'main' }), client);

    expect(client.sent[0]).toMatchObject({
      channel: 'terminal',
      event: 'created',
      payload: { status: 'success', terminal: { name: 'main', path: process.cwd(), type: 'zsh' } }
    });
  });

  it('replies status=failed with the reason when the shell cannot spawn', async () => {
    const { controller, broadcaster } = setup();
    const client = makeClient();
    (spawn as unknown as ReturnType<typeof vi.fn>).mockImplementationOnce(() => {
      throw new Error('spawn /nope ENOENT');
    });

    await controller.handle(msg('create', { shell: '/nope' }), client);

    expect(client.sent[0]).toMatchObject({
      channel: 'terminal',
      event: 'created',
      payload: { status: 'failed', error: 'spawn /nope ENOENT' }
    });
    expect(broadcaster.broadcasted).toHaveLength(0);
  });

  it('surfaces a phone-created terminal in the VS Code panel, not as a hidden pty', async () => {
    const { controller, presented } = setup();
    const client = makeClient();
    await controller.handle(msg('create', { shell: '/bin/zsh', name: 'from-phone' }), client);

    const id = (client.sent[0].payload as { terminal: { id: string } }).terminal.id;
    expect(presented).toEqual([id]);
  });

  it('does not present or confirm a terminal that failed to spawn', async () => {
    const { controller, presented } = setup();
    const client = makeClient();
    (spawn as unknown as ReturnType<typeof vi.fn>).mockImplementationOnce(() => {
      throw new Error('boom');
    });

    await controller.handle(msg('create', { shell: '/nope' }), client);

    expect(presented).toEqual([]);
    expect(client.sent[0]).toMatchObject({ payload: { status: 'failed' } });
  });

  it('marks a bad shell/cwd as NOT retryable — retrying can never succeed', async () => {
    for (const code of ['ENOENT', 'EACCES', 'ENOTDIR', 'EPERM']) {
      const { controller } = setup();
      const client = makeClient();
      (spawn as unknown as ReturnType<typeof vi.fn>).mockImplementationOnce(() => {
        throw Object.assign(new Error('spawn failed'), { code });
      });
      await controller.handle(msg('create', { shell: '/nope' }), client);
      expect(client.sent[0].payload).toMatchObject({ status: 'failed', retryable: false });
    }
  });

  it('marks a transient failure as retryable', async () => {
    const { controller } = setup();
    const client = makeClient();
    (spawn as unknown as ReturnType<typeof vi.fn>).mockImplementationOnce(() => {
      throw Object.assign(new Error('resource temporarily unavailable'), { code: 'EAGAIN' });
    });
    await controller.handle(msg('create', {}), client);
    expect(client.sent[0].payload).toMatchObject({ status: 'failed', retryable: true });
  });

  it('tells the client a terminal is gone instead of answering an attach with silence', async () => {
    const { controller } = setup();
    const client = makeClient();

    await controller.handle(msg('attach', { sessionId: 'term_vanished' }), client);

    expect(client.sent).toHaveLength(1);
    expect(client.sent[0]).toMatchObject({
      event: 'exit',
      window: 'win_self',
      payload: { sessionId: 'term_vanished', code: null }
    });
  });

  it('errors on an attach with no payload rather than dropping it', async () => {
    const { controller } = setup();
    const client = makeClient();
    await controller.handle({ id: 'm', channel: 'terminal', action: 'attach' }, client);
    expect(client.sent[0]).toMatchObject({ event: 'error' });
  });

  it('created carries the SAME summary shape the resource list returns', async () => {
    const { controller, broadcaster } = setup();
    const client = makeClient();
    await controller.handle(msg('create', { shell: '/bin/zsh', name: 'main' }), client);

    const reply = (client.sent[0].payload as { terminal: Record<string, unknown> }).terminal;
    const pushed = (broadcaster.broadcasted[0].payload as { terminal: Record<string, unknown> }).terminal;

    for (const shape of [reply, pushed]) {
      expect(Object.keys(shape).sort()).toEqual(['id', 'name', 'path', 'type']);
      expect(typeof shape.path).toBe('string');
      expect(shape.type).toBe('zsh');
    }
    expect(reply).toEqual(pushed);
  });

  it('streams pty data as broadcast data events', async () => {
    const { controller, broadcaster } = setup();
    await controller.handle(msg('create', { shell: '/bin/zsh' }), makeClient());
    spawned[0].emitData('hello');

    expect(broadcaster.broadcasted[0]).toMatchObject({
      channel: 'terminal',
      event: 'created',
      window: 'win_self',
      payload: { status: 'success' }
    });
    expect(broadcaster.broadcasted[1]).toMatchObject({
      channel: 'terminal',
      event: 'data',
      window: 'win_self',
      payload: { data: 'hello' }
    });
  });

  it('emits an exit event and forgets the session when the pty exits', async () => {
    const { controller, broadcaster, service } = setup();
    const client = makeClient();
    await controller.handle(msg('create', { shell: '/bin/zsh' }), client);
    const sessionId = (client.sent[0].payload as { terminal: { id: string } }).terminal.id;

    spawned[0].exitListener?.({ exitCode: 0 });

    expect(broadcaster.broadcasted[1]).toMatchObject({ event: 'exit', window: 'win_self', payload: { sessionId, code: 0 } });
    expect(service.get(sessionId)).toBeUndefined();
  });

  it('forwards input to the addressed session', async () => {
    const { controller, service } = setup();
    const client = makeClient();
    await controller.handle(msg('create', { shell: '/bin/zsh' }), client);
    const sessionId = (client.sent[0].payload as { terminal: { id: string } }).terminal.id;

    await controller.handle(msg('input', { sessionId, data: 'ls\n' }), makeClient());
    expect(spawned[0].write).toHaveBeenCalledWith('ls\n');
    expect(service).toBeDefined();
  });

  it('kills a session and reports the outcome', async () => {
    const { controller } = setup();
    const client = makeClient();
    await controller.handle(msg('create', { shell: '/bin/zsh' }), client);
    const sessionId = (client.sent[0].payload as { terminal: { id: string } }).terminal.id;

    const killClient = makeClient();
    await controller.handle(msg('kill', { sessionId }), killClient);
    expect(killClient.sent[0]).toMatchObject({ event: 'killed', payload: { sessionId, killed: true } });
  });

  it('replays the current SCREEN to a client that attaches, not the raw transcript', async () => {
    const { controller } = setup();
    const client = makeClient();
    await controller.handle(msg('create', { shell: '/bin/zsh' }), client);
    const sessionId = (client.sent[0].payload as { terminal: { id: string } }).terminal.id;
    spawned[0].emitData('user@host workdir % ');

    const attachClient = makeClient();
    await controller.handle(msg('attach', { sessionId }), attachClient);

    const sent = attachClient.sent[0];
    expect(sent).toMatchObject({ channel: 'terminal', event: 'data', payload: { sessionId } });
    expect((sent.payload as { data: string }).data).toContain('user@host workdir %');
  });

  it('collapses a redraw into ONE screen instead of replaying it twice', async () => {
    const ESC = String.fromCharCode(27);
    const { controller } = setup();
    const client = makeClient();
    await controller.handle(msg('create', { shell: '/bin/zsh' }), client);
    const sessionId = (client.sent[0].payload as { terminal: { id: string } }).terminal.id;

    spawned[0].emitData(`prompt % ${ESC}[K`);
    spawned[0].emitData(`\r\r${ESC}[0m${ESC}[J` + 'prompt % ');

    const attachClient = makeClient();
    await controller.handle(msg('attach', { sessionId }), attachClient);

    const data = (attachClient.sent[0].payload as { data: string }).data;
    expect((data.match(/prompt %/g) ?? []).length).toBe(1);
  });

  it('resizes on attach but a same-size re-attach is deduped (no clearing redraw on re-open)', async () => {
    const { controller, service } = setup();
    const client = makeClient();
    await controller.handle(msg('create', { shell: '/bin/zsh', cols: 80, rows: 24 }), client);
    const sessionId = (client.sent[0].payload as { terminal: { id: string } }).terminal.id;
    expect(service.get(sessionId)).toBeDefined();
    spawned[0].resize.mockClear();

    await controller.handle(msg('attach', { sessionId, cols: 52, rows: 20 }), makeClient());
    expect(spawned[0].resize).toHaveBeenCalledWith(52, 20);
    spawned[0].resize.mockClear();

    await controller.handle(msg('attach', { sessionId, cols: 52, rows: 20 }), makeClient());
    expect(spawned[0].resize).not.toHaveBeenCalled();
  });

  it('lists active sessions', async () => {
    const { controller } = setup();
    await controller.handle(msg('create', { shell: '/bin/zsh', name: 'one' }), makeClient());
    const listClient = makeClient();
    await controller.handle(msg('list', {}), listClient);

    expect(listClient.sent[0]).toMatchObject({ event: 'list' });
    expect((listClient.sent[0].payload as unknown[]).length).toBe(1);
  });
});
