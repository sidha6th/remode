import { RESOURCE_QUERY, RESOURCE_SEGMENTS } from '../constants/protocol.constants';

export function sessionsUrl(limit?: number): string {
  const base = RESOURCE_SEGMENTS.SESSIONS;
  return limit ? `${base}?${RESOURCE_QUERY.LIMIT}=${limit}` : base;
}

export function sessionTerminalsUrl(sessionId: string, limit?: number): string {
  const base = `${RESOURCE_SEGMENTS.SESSION}:${sessionId}/${RESOURCE_SEGMENTS.TERMINALS}`;
  return limit ? `${base}?${RESOURCE_QUERY.LIMIT}=${limit}` : base;
}

export function isTerminalsUrl(url: string): boolean {
  return url.split('?')[0].endsWith(RESOURCE_SEGMENTS.TERMINALS);
}

export function windowFromTerminalsUrl(url: string): string | null {
  const [resource] = url.split('?')[0].split('/');
  const [name, id] = resource.split(':');
  return name === RESOURCE_SEGMENTS.SESSION && id ? id : null;
}

export function isSessionsUrl(url: string): boolean {
  return url.split('?')[0] === RESOURCE_SEGMENTS.SESSIONS;
}

export function resourceKey(url: string): string {
  return url.split('?')[0];
}
