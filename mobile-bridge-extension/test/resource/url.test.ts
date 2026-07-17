import { describe, expect, it } from 'vitest';
import { parseResourceUrl } from '../../src/features/resource/helpers/url';

describe('parseResourceUrl', () => {
  it('parses a bare collection', () => {
    const parsed = parseResourceUrl('sessions');
    expect(parsed.segments).toEqual([{ resource: 'sessions' }]);
  });

  it('parses an instance, sub-collection and query without regex', () => {
    const parsed = parseResourceUrl('session:win_1/terminals?limit=20');
    expect(parsed.segments).toEqual([
      { resource: 'session', id: 'win_1' },
      { resource: 'terminals' }
    ]);
    expect(parsed.query.get('limit')).toBe('20');
  });

  it('ignores empty segments', () => {
    expect(parseResourceUrl('/sessions/').segments).toEqual([{ resource: 'sessions' }]);
  });
});
