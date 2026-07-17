import { describe, expect, it, vi } from 'vitest';
import { HubRelay } from '../../src/features/hub/hub.relay';
import { MemberRegistry } from '../../src/features/hub/member-registry';
import { IBroadcaster, IClientSession, InboundMessage, RelayFrame } from '../../src/common/types';
import { PresenceService } from '../../src/features/presence';

const presence = { selfId: 'win_hub' } as PresenceService;

function client(id: string) {
  const sent: RelayFrame[] = [];
  return { id, sent, send: (m: RelayFrame) => sent.push(m), close: vi.fn() };
}

function bus() {
  const to: Array<{ clientId: string; message: RelayFrame }> = [];
  const all: RelayFrame[] = [];
  const broadcaster: IBroadcaster = {
    sendTo: (clientId, message) => to.push({ clientId, message }),
    broadcast: (message) => all.push(message)
  };
  return { broadcaster, to, all };
}

function ask(window: string, id = 'r1'): InboundMessage {
  return { id, channel: 'resource', action: `session:${window}/terminals`, window };
}

describe('HubRelay', () => {
  it('forwards a frame aimed at another window to that member', () => {
    const registry = new MemberRegistry();
    const member = client('c_member');
    registry.add('win_other', member);
    const { broadcaster } = bus();
    const relay = new HubRelay(registry, presence, broadcaster);
    const phone = client('c_phone');

    const message = ask('win_other');
    expect(relay.targetsAnotherWindow(message)).toBe(true);
    relay.forward(message, phone as unknown as IClientSession);

    expect(member.sent).toHaveLength(1);
    expect(member.sent[0]).toMatchObject({ action: 'session:win_other/terminals' });
  });

  it('does not relay frames aimed at this window or at the hub channel', () => {
    const relay = new HubRelay(new MemberRegistry(), presence, bus().broadcaster);

    expect(relay.targetsAnotherWindow(ask('win_hub'))).toBe(false);
    expect(relay.targetsAnotherWindow({ id: 'x', channel: 'hub', action: 'register', window: 'win_a' })).toBe(false);
  });

  it('routes a member reply back to the phone that asked', () => {
    const registry = new MemberRegistry();
    const member = client('c_member');
    registry.add('win_other', member);
    const { broadcaster, to } = bus();
    const relay = new HubRelay(registry, presence, broadcaster);
    const phone = client('c_phone');
    relay.forward(ask('win_other'), phone as unknown as IClientSession);

    const handled = relay.handleMemberFrame(
      JSON.stringify({ id: 'r1', channel: 'resource', event: 'session:win_other/terminals', payload: [{ id: 't1' }] }),
      member as unknown as IClientSession
    );

    expect(handled).toBe(true);
    expect(to).toHaveLength(1);
    expect(to[0].clientId).toBe('c_phone');
    expect(to[0].message).toMatchObject({ window: 'win_other', payload: [{ id: 't1' }] });
  });

  it('broadcasts an unsolicited member event to phones', () => {
    const registry = new MemberRegistry();
    const member = client('c_member');
    registry.add('win_other', member);
    const { broadcaster, all } = bus();
    const relay = new HubRelay(registry, presence, broadcaster);

    relay.handleMemberFrame(
      JSON.stringify({ channel: 'terminal', event: 'data', payload: { sessionId: 't1', data: 'hi' } }),
      member as unknown as IClientSession
    );

    expect(all).toHaveLength(1);
    expect(all[0]).toMatchObject({ event: 'data', window: 'win_other' });
  });

  it('errors to the phone when the target window is not registered', () => {
    const relay = new HubRelay(new MemberRegistry(), presence, bus().broadcaster);
    const phone = client('c_phone');

    relay.forward(ask('win_ghost'), phone as unknown as IClientSession);

    expect(phone.sent[0]).toMatchObject({ event: 'error' });
    expect((phone.sent[0] as { error: string }).error).toContain('win_ghost');
  });

  it('fails pending requests when the member disconnects instead of hanging', () => {
    const registry = new MemberRegistry();
    const member = client('c_member');
    registry.add('win_other', member);
    const { broadcaster, to } = bus();
    const relay = new HubRelay(registry, presence, broadcaster);
    const phone = client('c_phone');
    relay.forward(ask('win_other'), phone as unknown as IClientSession);

    relay.releaseWindow('win_other');

    expect(to).toHaveLength(1);
    expect(to[0].clientId).toBe('c_phone');
    expect((to[0].message as { error: string }).error).toContain('disconnected');
  });

  it('ignores frames from a client that is not a member', () => {
    const relay = new HubRelay(new MemberRegistry(), presence, bus().broadcaster);
    const phone = client('c_phone');

    const handled = relay.handleMemberFrame(
      JSON.stringify({ channel: 'terminal', event: 'data' }),
      phone as unknown as IClientSession
    );

    expect(handled).toBe(false);
  });
});
