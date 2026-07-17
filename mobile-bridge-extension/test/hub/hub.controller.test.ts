import { describe, expect, it, vi } from 'vitest';
import { HubController } from '../../src/features/hub/hub.controller';
import { MemberRegistry } from '../../src/features/hub/member-registry';
import { IBroadcaster, IClientSession, InboundMessage } from '../../src/common/types';

function broadcaster(): IBroadcaster {
  return { broadcast: vi.fn(), sendTo: vi.fn() };
}

function client(id: string): IClientSession {
  return { id, send: vi.fn(), close: vi.fn() };
}

function register(payload: unknown): InboundMessage {
  return { id: 'm', channel: 'hub', action: 'register', payload };
}

describe('HubController', () => {
  it('registers a member window into the registry', async () => {
    const registry = new MemberRegistry();
    const controller = new HubController(broadcaster(), registry);
    const session = client('c1');
    await controller.handle(register({ windowId: 'win1', name: 'remode', workspacePath: '/w' }), session);
    expect(registry.get('win1')).toBe(session);
  });

  it('ignores a register frame with no windowId', async () => {
    const registry = new MemberRegistry();
    const controller = new HubController(broadcaster(), registry);
    await controller.handle(register({}), client('c1'));
    expect(registry.windows()).toEqual([]);
  });
});
