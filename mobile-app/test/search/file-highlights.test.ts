import { fileHighlights } from '../../src/features/search/helpers/file-highlights';
import { SearchFileResult } from '../../src/common/types';

describe('fileHighlights — reuses ripgrep match ranges as editor highlights (no re-search on the phone)', () => {
  it('flattens every match range in a file into {line, from, to}', () => {
    const file: SearchFileResult = {
      path: 'a.ts',
      matches: [
        { line: 3, text: 'x', ranges: [{ start: 0, end: 2 }, { start: 5, end: 7 }] },
        { line: 9, text: 'y', ranges: [{ start: 1, end: 3 }] }
      ]
    };
    expect(fileHighlights(file)).toEqual([
      { line: 3, from: 0, to: 2 },
      { line: 3, from: 5, to: 7 },
      { line: 9, from: 1, to: 3 }
    ]);
  });

  it('returns no highlights for an unknown file', () => {
    expect(fileHighlights(undefined)).toEqual([]);
  });
});
