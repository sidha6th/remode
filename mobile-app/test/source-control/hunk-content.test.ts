import { parseHunkMessage, spliceHunk } from '../../src/features/source-control/helpers/hunk-content';
import { GitContentPayload } from '../../src/common/types';

const side = (text: string) => ({ text, bytes: text.length, binary: false, tooLarge: false });

const original = 'line1\nline2\nline3\n';
const modified = 'LINE1\nline2\nLINE3\n';
const content: GitContentPayload = { root: '/repo', path: 'a.ts', staged: false, status: 5, original: side(original), modified: side(modified) };

const line1 = { fromA: 0, toA: 6, fromB: 0, toB: 6 };
const line3 = { fromA: 12, toA: 18, fromB: 12, toB: 18 };

describe('spliceHunk — stage sets index←working for the hunk, revert sets working←index', () => {
  it('stage: the index gets ONLY the chosen hunk from the working file', () => {
    expect(spliceHunk('stageHunk', content, line1)).toBe('LINE1\nline2\nline3\n');
    expect(spliceHunk('stageHunk', content, line3)).toBe('line1\nline2\nLINE3\n');
  });

  it('revert: the working file gets ONLY the chosen hunk reverted to the index', () => {
    expect(spliceHunk('revertHunk', content, line1)).toBe('line1\nline2\nLINE3\n');
    expect(spliceHunk('revertHunk', content, line3)).toBe('LINE1\nline2\nline3\n');
  });

  it('leaves the other hunks untouched (a two-hunk file, staging one)', () => {
    const staged = spliceHunk('stageHunk', content, line1);
    expect(staged).toContain('LINE1');
    expect(staged).toContain('line3');
    expect(staged).not.toContain('LINE3');
  });
});

describe('parseHunkMessage — the WebView→RN boundary rejects anything malformed', () => {
  it('accepts a well-formed stage/revert message', () => {
    expect(parseHunkMessage(JSON.stringify({ type: 'stageHunk', fromA: 0, toA: 6, fromB: 0, toB: 6 }))).toEqual({
      type: 'stageHunk',
      fromA: 0,
      toA: 6,
      fromB: 0,
      toB: 6
    });
  });

  it('drops an unknown type, a non-numeric range, and invalid json', () => {
    expect(parseHunkMessage(JSON.stringify({ type: 'nope', fromA: 0, toA: 6, fromB: 0, toB: 6 }))).toBeNull();
    expect(parseHunkMessage(JSON.stringify({ type: 'stageHunk', fromA: 'x', toA: 6, fromB: 0, toB: 6 }))).toBeNull();
    expect(parseHunkMessage('not json')).toBeNull();
    expect(parseHunkMessage('null')).toBeNull();
  });
});
