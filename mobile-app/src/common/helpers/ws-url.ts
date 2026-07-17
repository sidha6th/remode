import { WS_PROTOCOLS } from '../constants/connection.constants';
const WS_SCHEME = /^wss?:\/\//i;

export function normalizeWsUrl(input: string): string {
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    return '';
  }
  if (WS_SCHEME.test(trimmed)) {
    return trimmed;
  }
  if (/^https:\/\//i.test(trimmed)) {
    return trimmed.replace(/^https/i, 'wss');
  }
  if (/^http:\/\//i.test(trimmed)) {
    return trimmed.replace(/^http/i, 'ws');
  }
  return `ws://${trimmed}`;
}

export function isValidWsUrl(input: string): boolean {
  const normalized = normalizeWsUrl(input);
  if (!normalized) {
    return false;
  }
  try {
    const parsed = new URL(normalized);
    return (parsed.protocol === WS_PROTOCOLS.WS || parsed.protocol === WS_PROTOCOLS.WSS) && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}
