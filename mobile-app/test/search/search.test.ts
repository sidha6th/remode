import { highlightLine } from '../../src/features/search/helpers/highlight-line';
import { buildSearchSections, sectionKey } from '../../src/features/search/helpers/search-sections';
import { parseSocketEvent } from '../../src/features/connection/helpers/socket-event.parser';
import { SearchResultsPayload } from '../../src/common/types';

describe('highlightLine — split the line into plain + matched segments (VS Code result rendering)', () => {
  it('trims leading indentation and shifts the match ranges to the trimmed line', () => {
    const segments = highlightLine('    const GitService = 1', [{ start: 10, end: 20 }]);
    expect(segments).toEqual([
      { text: 'const ', match: false },
      { text: 'GitService', match: true },
      { text: ' = 1', match: false }
    ]);
  });

  it('handles a match at the very start and multiple matches on one line', () => {
    const segments = highlightLine('foo and foo', [
      { start: 0, end: 3 },
      { start: 8, end: 11 }
    ]);
    expect(segments.filter((s) => s.match).map((s) => s.text)).toEqual(['foo', 'foo']);
    expect(segments.map((s) => s.text).join('')).toBe('foo and foo');
  });

  it('returns the whole line as one plain segment when there are no ranges', () => {
    expect(highlightLine('plain line', [])).toEqual([{ text: 'plain line', match: false }]);
  });
});

const results: SearchResultsPayload = {
  query: 'foo',
  total: 3,
  fileCount: 2,
  capped: false,
  files: [
    { path: 'src/a.ts', matches: [{ line: 1, text: 'foo', ranges: [{ start: 0, end: 3 }] }] },
    {
      path: 'src/b.ts',
      matches: [
        { line: 4, text: 'a foo', ranges: [{ start: 2, end: 5 }] },
        { line: 9, text: 'foo b', ranges: [{ start: 0, end: 3 }] }
      ]
    }
  ]
};

describe('buildSearchSections — one SectionList section per file, collapse-aware', () => {
  it('maps files to sections keyed by window/path with a per-file count', () => {
    const sections = buildSearchSections(results, 'w1', () => false);
    expect(sections.map((s) => [s.path, s.count, s.data.length])).toEqual([
      ['src/a.ts', 1, 1],
      ['src/b.ts', 2, 2]
    ]);
    expect(sections[0].key).toBe(sectionKey('w1', 'src/a.ts'));
  });

  it('hides a collapsed file’s matches but keeps its header + count', () => {
    const collapsed = (key: string) => key === sectionKey('w1', 'src/b.ts');
    const sections = buildSearchSections(results, 'w1', collapsed);
    expect(sections[1]).toMatchObject({ path: 'src/b.ts', count: 2, collapsed: true, data: [] });
  });

  it('returns no sections before any search has run', () => {
    expect(buildSearchSections(undefined, 'w1', () => false)).toEqual([]);
  });
});

const frame = (value: object) => JSON.stringify(value);

describe('parseSocketEvent — a search results frame', () => {
  it('narrows a search/results message into a typed searchResults event carrying its window', () => {
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'search', event: 'results', payload: results, window: 'w1' }))
    ).toEqual({ type: 'searchResults', window: 'w1', results });
  });

  it('drops a results frame with no window or a malformed payload', () => {
    expect(parseSocketEvent(frame({ type: 'message', channel: 'search', event: 'results', payload: results }))).toBeNull();
    const bad = { query: 'x', total: 1, fileCount: 1, capped: false, files: [{ path: 'a', matches: [{ line: 1 }] }] };
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'search', event: 'results', payload: bad, window: 'w1' }))
    ).toBeNull();
  });
});
