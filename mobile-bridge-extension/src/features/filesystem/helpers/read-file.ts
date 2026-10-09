import { FILE_READ } from '../constants/filesystem.constants';
import { FileContentPayload } from '../types/filesystem.types';

function isBinary(buffer: Buffer): boolean {
  const end = Math.min(buffer.length, FILE_READ.SNIFF_BYTES);
  for (let index = 0; index < end; index++) {
    if (buffer[index] === 0) {
      return true;
    }
  }
  return false;
}

function splitLines(text: string): string[] {
  const lines = text.split('\n').map((line) => (line.endsWith('\r') ? line.slice(0, -1) : line));
  if (lines.length > 1 && lines[lines.length - 1] === '') {
    lines.pop();
  }
  return lines;
}

function emptyPage(path: string, flags: { binary?: boolean; tooLarge?: boolean }): FileContentPayload {
  return {
    path,
    lines: [],
    offset: 0,
    total: 0,
    eof: true,
    binary: flags.binary ?? false,
    tooLarge: flags.tooLarge ?? false
  };
}

export function buildContentPage(
  buffer: Buffer,
  path: string,
  offset: number,
  limit: number
): FileContentPayload {
  if (buffer.length > FILE_READ.MAX_BYTES) {
    return emptyPage(path, { tooLarge: true });
  }
  if (isBinary(buffer)) {
    return emptyPage(path, { binary: true });
  }
  const all = splitLines(buffer.toString('utf8'));
  const start = Math.max(0, Math.min(offset, all.length));
  const size = limit > 0 ? limit : FILE_READ.DEFAULT_LIMIT;
  const lines = all.slice(start, start + size);
  return {
    path,
    lines,
    offset: start,
    total: all.length,
    eof: start + lines.length >= all.length,
    binary: false,
    tooLarge: false
  };
}
