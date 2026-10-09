import { SearchRange } from '../../../common/types';

export interface HighlightSegment {
  text: string;
  match: boolean;
}

export function highlightLine(text: string, ranges: SearchRange[]): HighlightSegment[] {
  const lead = text.length - text.trimStart().length;
  const line = text.slice(lead);
  const shifted = ranges
    .map((range) => ({ start: Math.max(0, range.start - lead), end: Math.max(0, range.end - lead) }))
    .filter((range) => range.end > range.start)
    .sort((a, b) => a.start - b.start);
  const segments: HighlightSegment[] = [];
  let cursor = 0;
  for (const range of shifted) {
    const start = Math.max(cursor, range.start);
    if (start > cursor) {
      segments.push({ text: line.slice(cursor, start), match: false });
    }
    if (range.end > start) {
      segments.push({ text: line.slice(start, range.end), match: true });
      cursor = range.end;
    }
  }
  if (cursor < line.length) {
    segments.push({ text: line.slice(cursor), match: false });
  }
  return segments;
}
