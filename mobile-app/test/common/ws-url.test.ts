import { normalizeWsUrl, isValidWsUrl } from '../../src/common/helpers/ws-url';

describe('normalizeWsUrl', () => {
  it('keeps an explicit ws/wss url and trims it', () => {
    expect(normalizeWsUrl('  ws://127.0.0.1:4599  ')).toBe('ws://127.0.0.1:4599');
    expect(normalizeWsUrl('wss://tunnel.example')).toBe('wss://tunnel.example');
  });

  it('upgrades an https tunnel url to wss', () => {
    expect(normalizeWsUrl('https://38r1c35t-1121.inc1.devtunnels.ms/')).toBe(
      'wss://38r1c35t-1121.inc1.devtunnels.ms/'
    );
  });

  it('downgrades http to ws', () => {
    expect(normalizeWsUrl('http://192.168.1.5:4599')).toBe('ws://192.168.1.5:4599');
  });

  it('defaults a bare host:port to ws', () => {
    expect(normalizeWsUrl('192.168.1.5:4599')).toBe('ws://192.168.1.5:4599');
  });

  it('returns empty for empty input', () => {
    expect(normalizeWsUrl('   ')).toBe('');
  });
});

describe('isValidWsUrl', () => {
  it('accepts anything that normalizes to a ws/wss url', () => {
    expect(isValidWsUrl('ws://127.0.0.1:4599')).toBe(true);
    expect(isValidWsUrl('https://tunnel.example')).toBe(true);
    expect(isValidWsUrl('192.168.1.5:4599')).toBe(true);
  });

  it('rejects empty input', () => {
    expect(isValidWsUrl('')).toBe(false);
    expect(isValidWsUrl('   ')).toBe(false);
  });

  it('rejects a scheme with no host (real parse, not just a prefix check)', () => {
    expect(isValidWsUrl('ws://')).toBe(false);
    expect(isValidWsUrl('wss://')).toBe(false);
    expect(isValidWsUrl('http://')).toBe(false);
  });
});
