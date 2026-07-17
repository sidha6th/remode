import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

vi.mock('node-pty', () => ({
  spawn: vi.fn(() => ({
    pid: 1,
    onData() {},
    onExit() {},
    write: vi.fn(),
    resize: vi.fn(),
    kill: vi.fn()
  }))
}));

import * as vscode from 'vscode';
import { ResourceController } from '../../src/features/resource/resource.controller';
import { TerminalService } from '../../src/features/terminal/terminal.service';
import { PresenceService } from '../../src/features/presence/presence.service';
import { IBroadcaster, IClientSession, InboundMessage, OutboundMessage } from '../../src/common/types';

let dir: string;

function makeClient(): IClientSession & { sent: OutboundMessage[] } {
  const sent: OutboundMessage[] = [];
  return { id: 'c', sent, send: (m: OutboundMessage) => sent.push(m), close: vi.fn() };
}

function broadcaster(): IBroadcaster {
  return { broadcast: vi.fn(), sendTo: vi.fn() };
}

function presenceIn(root: string): PresenceService {
  const service = new PresenceService(vscode.Uri.file(root) as unknown as vscode.Uri);
  service.register();
  return service;
}

function msg(action: string): InboundMessage {
  return { id: 'm', channel: 'resource', action };
}

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'resource-'));
});

afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

describe('ResourceController', () => {
  it('answers the `sessions` url from presence', async () => {
    const presence = presenceIn(dir);
    const controller = new ResourceController(broadcaster(), new TerminalService(), presence);
    const client = makeClient();
    await controller.handle(msg('sessions'), client);
    expect(client.sent[0]).toMatchObject({ channel: 'resource', event: 'sessions' });
    expect((client.sent[0].payload as unknown[]).length).toBe(1);
    presence.dispose();
  });

  it('answers `session:<self>/terminals` as { id, name, path, type }', async () => {
    const presence = presenceIn(dir);
    const terminals = new TerminalService();
    terminals.create({ shell: '/bin/zsh', cwd: '/work', cols: 80, rows: 24, name: 'shell' });
    const controller = new ResourceController(broadcaster(), terminals, presence);
    const client = makeClient();
    await controller.handle(msg(`session:${presence.selfId}/terminals`), client);
    const payload = client.sent[0].payload as Array<Record<string, unknown>>;
    expect(client.sent[0].event).toBe(`session:${presence.selfId}/terminals`);
    expect(payload[0]).toMatchObject({ name: 'shell', path: '/work', type: 'zsh' });
    presence.dispose();
  });

  it('errors for a session that is not this window instead of hiding it as an empty list', async () => {
    const presence = presenceIn(dir);
    const controller = new ResourceController(broadcaster(), new TerminalService(), presence);
    const client = makeClient();
    await controller.handle(msg('session:someone-else/terminals'), client);
    expect(client.sent[0].error).toContain('someone-else');
    expect(client.sent[0].payload).toBeUndefined();
    presence.dispose();
  });

  it('errors on an unknown resource url', async () => {
    const presence = presenceIn(dir);
    const controller = new ResourceController(broadcaster(), new TerminalService(), presence);
    const client = makeClient();
    await controller.handle(msg('widgets'), client);
    expect(client.sent[0]).toMatchObject({ event: 'error' });
    presence.dispose();
  });
});
