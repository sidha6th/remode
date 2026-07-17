import {
  isSessionsUrl,
  isTerminalsUrl,
  sessionTerminalsUrl,
  sessionsUrl
} from '../../src/common/helpers/resource-url';

describe('resource-url', () => {
  it('builds session and terminal urls, with optional limit', () => {
    expect(sessionsUrl()).toBe('sessions');
    expect(sessionsUrl(20)).toBe('sessions?limit=20');
    expect(sessionTerminalsUrl('w1')).toBe('session:w1/terminals');
    expect(sessionTerminalsUrl('w1', 5)).toBe('session:w1/terminals?limit=5');
  });

  it('classifies response urls (ignoring the query)', () => {
    expect(isSessionsUrl('sessions')).toBe(true);
    expect(isSessionsUrl('sessions?limit=20')).toBe(true);
    expect(isSessionsUrl('session:w1/terminals')).toBe(false);
    expect(isTerminalsUrl('session:w1/terminals')).toBe(true);
    expect(isTerminalsUrl('session:w1/terminals?limit=5')).toBe(true);
    expect(isTerminalsUrl('sessions')).toBe(false);
  });
});
