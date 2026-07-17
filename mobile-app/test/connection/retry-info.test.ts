import { retryInfo } from '../../src/features/connection/helpers/retry-info';

describe('retryInfo', () => {
  it('is empty while idle, connecting, or connected', () => {
    expect(retryInfo('connected', 0, null)).toBe('');
    expect(retryInfo('connecting', 0, null)).toBe('');
    expect(retryInfo('idle', 0, null)).toBe('');
  });

  it('shows the attempt and next-try clock while reconnecting', () => {
    const ts = new Date(2026, 0, 1, 9, 5, 3).getTime();
    expect(retryInfo('reconnecting', 3, ts)).toBe('Reconnecting · attempt 3/10 · next try 09:05:03');
  });

  it('reports when it has stopped retrying', () => {
    expect(retryInfo('failed', 10, null)).toBe('Stopped after 10 attempts');
  });
});
