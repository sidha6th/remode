import { describe, expect, it, vi } from 'vitest';

vi.mock('fs', () => ({
  mkdirSync: vi.fn(),
  watch: vi.fn(() => ({ close: vi.fn() })),
  writeFileSync: vi.fn(),
  readFileSync: vi.fn(() => JSON.stringify({ port: 4599, hostWindowId: 'win_hub', pid: 1 })),
  unlinkSync: vi.fn()
}));

vi.mock('../../src/common/utils', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../src/common/utils')>()),
  isProcessAlive: () => true
}));

import * as vscode from 'vscode';
import { HubCoordinator } from '../../src/features/hub/hub.coordinator';
import { MemberRegistry } from '../../src/features/hub/member-registry';
import { ConnectionServer, MessageRouter } from '../../src/features/connection';
import { PresenceService } from '../../src/features/presence';
import { ConfigService } from '../../src/common/services';

function fakeServer() {
  return {
    onListening: undefined as (() => void) | undefined,
    onBindConflict: undefined as (() => void) | undefined,
    onDisconnect: vi.fn(),
    attachRelay: vi.fn(),
    detachRelay: vi.fn(),
    start: vi.fn(),
    stop: vi.fn()
  };
}

const presence = {
  identity: { id: 'win_self', name: 'self', workspacePath: '/w' },
  selfId: 'win_self',
  list: () => [{ id: 'win_hub', name: 'Current', workspacePath: '/c', pid: 1, openedAt: 0 }]
} as unknown as PresenceService;

const config = { connection: { host: '127.0.0.1', port: 4599 }, enabled: true } as ConfigService;
const storage = { fsPath: '/tmp/store' } as vscode.Uri;

function build(server: ReturnType<typeof fakeServer>, settings: ConfigService = config) {
  return new HubCoordinator(
    server as unknown as ConnectionServer,
    new MemberRegistry(),
    presence,
    storage,
    settings,
    { route: () => Promise.resolve(), register: () => undefined, useRelay: () => undefined } as unknown as MessageRouter
  );
}

const disabled = { connection: { host: '127.0.0.1', port: 4599 }, enabled: false } as ConfigService;

describe('HubCoordinator role', () => {
  it('starts unknown and becomes hub when the server listens', () => {
    const server = fakeServer();
    const coordinator = build(server);
    const changes: string[] = [];
    coordinator.onRoleChanged(() => changes.push(coordinator.role));

    expect(coordinator.role).toBe('unknown');
    coordinator.start();
    server.onListening?.();

    expect(coordinator.role).toBe('hub');
    expect(changes).toEqual(['hub']);
  });

  it('becomes a member on a bind conflict and reports the hub name', () => {
    const server = fakeServer();
    const coordinator = build(server);
    const changes: string[] = [];
    coordinator.onRoleChanged(() => changes.push(coordinator.role));

    coordinator.start();
    server.onBindConflict?.();

    expect(coordinator.role).toBe('member');
    expect(changes).toEqual(['member']);
    expect(coordinator.hubName).toBe('Current');
  });

  it('attaches the hub pipe as a broadcast target so member events leave the window', () => {
    const server = fakeServer();
    const coordinator = build(server);

    coordinator.start();
    server.onBindConflict?.();

    expect(server.attachRelay).toHaveBeenCalledTimes(1);
  });

  it('detaches the hub pipe when the window is elected hub', () => {
    const server = fakeServer();
    const coordinator = build(server);

    coordinator.start();
    server.onBindConflict?.();
    server.onListening?.();

    expect(server.detachRelay).toHaveBeenCalledTimes(1);
    expect(coordinator.role).toBe('hub');
  });

  it('does not bind when the shared enabled setting is off', () => {
    const server = fakeServer();
    const coordinator = build(server, disabled);

    coordinator.start();

    expect(server.start).not.toHaveBeenCalled();
    expect(coordinator.role).toBe('unknown');
  });

  it('reconcile stops the window when the shared setting is turned off', () => {
    const server = fakeServer();
    const toggling = { connection: { host: '127.0.0.1', port: 4599 }, enabled: true } as {
      connection: { host: string; port: number };
      enabled: boolean;
    };
    const coordinator = build(server, toggling as unknown as ConfigService);
    coordinator.start();
    server.onListening?.();
    expect(coordinator.role).toBe('hub');

    toggling.enabled = false;
    coordinator.reconcile();

    expect(server.stop).toHaveBeenCalled();
    expect(coordinator.role).toBe('unknown');
  });

  it('a disabled member does not take over the port when the hub disappears', () => {
    const server = fakeServer();
    const toggling = { connection: { host: '127.0.0.1', port: 4599 }, enabled: true } as {
      connection: { host: string; port: number };
      enabled: boolean;
    };
    const coordinator = build(server, toggling as unknown as ConfigService);
    coordinator.start();
    server.onBindConflict?.();
    expect(coordinator.role).toBe('member');

    toggling.enabled = false;
    coordinator.reconcile();
    server.start.mockClear();

    expect(server.start).not.toHaveBeenCalled();
  });

  it('surfaces an error but still becomes hub when the marker cannot be written', async () => {
    const fs = await import('fs');
    (fs.writeFileSync as unknown as ReturnType<typeof vi.fn>).mockImplementationOnce(() => {
      throw new Error('EACCES');
    });
    const server = fakeServer();
    const coordinator = build(server);
    const errors: string[] = [];
    coordinator.onError((reason) => errors.push(reason));

    coordinator.start();
    server.onListening?.();

    expect(coordinator.role).toBe('hub');
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('other VS Code windows');
  });

  it('does not notify listeners when the role does not change', () => {
    const server = fakeServer();
    const coordinator = build(server);
    const changes: string[] = [];
    coordinator.onRoleChanged(() => changes.push(coordinator.role));

    coordinator.start();
    server.onListening?.();
    server.onListening?.();

    expect(changes).toEqual(['hub']);
  });
});
