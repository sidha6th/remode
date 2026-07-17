import { describe, expect, it } from 'vitest';
import { generateId } from '../../src/common/utils/id.util';
import { generateNonce } from '../../src/common/utils/nonce.util';
import { pickLanAddress } from '../../src/common/utils/network.util';

describe('generateId', () => {
  it('prefixes the id with the given prefix', () => {
    expect(generateId('term')).toMatch(/^term_/);
  });

  it('produces a distinct id on each call', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateId('client')));
    expect(ids.size).toBe(100);
  });
});

describe('generateNonce', () => {
  it('returns 32 hex characters', () => {
    expect(generateNonce()).toMatch(/^[0-9a-f]{32}$/);
  });

  it('produces a distinct nonce on each call', () => {
    expect(generateNonce()).not.toBe(generateNonce());
  });
});

describe('pickLanAddress', () => {
  it('returns the first external IPv4 address, skipping loopback and IPv6', () => {
    const address = pickLanAddress({
      lo0: [{ address: '127.0.0.1', family: 'IPv4', internal: true }],
      en0: [
        { address: 'fe80::1', family: 'IPv6', internal: false },
        { address: '192.168.1.38', family: 'IPv4', internal: false }
      ]
    });
    expect(address).toBe('192.168.1.38');
  });

  it('returns undefined when only loopback interfaces exist', () => {
    expect(pickLanAddress({ lo0: [{ address: '127.0.0.1', family: 'IPv4', internal: true }] })).toBeUndefined();
  });
});
