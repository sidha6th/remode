import { describe, expect, it, vi } from 'vitest';
import { MemberRegistry } from '../../src/features/hub/member-registry';
import { IClientSession } from '../../src/common/types';

function client(id: string): IClientSession {
  return { id, send: vi.fn(), close: vi.fn() };
}

describe('MemberRegistry', () => {
  it('registers and looks up a member by window id', () => {
    const registry = new MemberRegistry();
    const session = client('c1');
    registry.add('win1', session);
    expect(registry.get('win1')).toBe(session);
    expect(registry.has('win1')).toBe(true);
    expect(registry.windows()).toEqual(['win1']);
  });

  it('removes a member by its client id (O(1) both directions)', () => {
    const registry = new MemberRegistry();
    registry.add('win1', client('c1'));
    registry.removeByClient('c1');
    expect(registry.has('win1')).toBe(false);
    expect(registry.windows()).toEqual([]);
  });

  it('ignores removal of a client that is not a member', () => {
    const registry = new MemberRegistry();
    registry.add('win1', client('c1'));
    registry.removeByClient('phone-client');
    expect(registry.has('win1')).toBe(true);
  });
});
