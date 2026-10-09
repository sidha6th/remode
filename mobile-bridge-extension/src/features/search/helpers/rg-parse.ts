import { NEWLINE, PATH_SEP, RG_EVENTS, RG_PATH_PREFIX, WINDOWS_SEP } from '../constants/search.constants';
import { RgEvent, RgMatchData, SearchMatch, SearchRange } from '../types/search.types';

export function parseRgEvent(line: string): RgEvent | undefined {
  const trimmed = line.trim();
  if (trimmed === '') {
    return undefined;
  }
  try {
    const value = JSON.parse(trimmed) as RgEvent;
    return typeof value?.type === 'string' ? value : undefined;
  } catch {
    return undefined;
  }
}

function byteToChar(text: string, byteOffset: number): number {
  return Buffer.from(text, 'utf8').subarray(0, byteOffset).toString('utf8').length;
}

function stripNewline(text: string): string {
  return text.endsWith(NEWLINE) ? text.slice(0, -1) : text;
}

function relativePath(raw: string): string {
  const normalized = raw.split(WINDOWS_SEP).join(PATH_SEP);
  return normalized.startsWith(RG_PATH_PREFIX) ? normalized.slice(RG_PATH_PREFIX.length) : normalized;
}

export function matchFrom(data: RgMatchData): { path: string; match: SearchMatch } | undefined {
  const raw = data.lines?.text;
  const filePath = data.path?.text;
  if (raw === undefined || filePath === undefined) {
    return undefined;
  }
  const text = stripNewline(raw);
  const ranges: SearchRange[] = (data.submatches ?? []).map((sub) => ({
    start: byteToChar(text, sub.start),
    end: byteToChar(text, sub.end)
  }));
  return { path: relativePath(filePath), match: { line: data.line_number, text, ranges } };
}

export function isMatchEvent(event: RgEvent): boolean {
  return event.type === RG_EVENTS.MATCH;
}
