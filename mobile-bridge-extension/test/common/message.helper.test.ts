import { describe, expect, it } from 'vitest';
import { parseInbound } from '../../src/common/helpers/message.helper';

describe('parseInbound', () => {
  it('parses a well-formed message', () => {
    const raw = JSON.stringify({ id: 'a1', channel: 'terminal', action: 'create', payload: { cols: 80 } });
    expect(parseInbound(raw)).toEqual({ id: 'a1', channel: 'terminal', action: 'create', payload: { cols: 80 } });
  });

  it('defaults a missing id to an empty string', () => {
    const raw = JSON.stringify({ channel: 'git', action: 'status' });
    expect(parseInbound(raw)).toEqual({ id: '', channel: 'git', action: 'status', payload: undefined });
  });

  it('coerces a non-string id to an empty string', () => {
    const raw = JSON.stringify({ id: 42, channel: 'git', action: 'status' });
    expect(parseInbound(raw)?.id).toBe('');
  });

  it('returns undefined when channel is missing', () => {
    expect(parseInbound(JSON.stringify({ action: 'status' }))).toBeUndefined();
  });

  it('returns undefined when action is missing', () => {
    expect(parseInbound(JSON.stringify({ channel: 'git' }))).toBeUndefined();
  });

  it('returns undefined for non-string channel or action', () => {
    expect(parseInbound(JSON.stringify({ channel: 1, action: 'x' }))).toBeUndefined();
    expect(parseInbound(JSON.stringify({ channel: 'git', action: 2 }))).toBeUndefined();
  });

  it('returns undefined for invalid JSON', () => {
    expect(parseInbound('{ not json')).toBeUndefined();
  });
});
