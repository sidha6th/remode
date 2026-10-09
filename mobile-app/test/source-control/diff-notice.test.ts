import { isOneSided, noticeFor } from '../../src/features/source-control/helpers/diff-notice';
import { GitContentPayload } from '../../src/common/types';

const side = (text: string, over: Partial<GitContentPayload['original']> = {}) => ({
  text,
  bytes: text.length,
  binary: false,
  tooLarge: false,
  ...over
});

function content(original: string, modified: string, over: Partial<GitContentPayload> = {}): GitContentPayload {
  return { root: '/repo', path: 'a.ts', staged: false, status: 5, original: side(original), modified: side(modified), ...over };
}

describe('isOneSided — a newly created / deleted file has no diff, just content (VS Code getLeftResource)', () => {
  it('is true for an ADDED/untracked file (empty original, real modified) — show the file, not a split', () => {
    expect(isOneSided(content('', 'const a = 1\n'))).toBe(true);
  });

  it('is true for a DELETED file (real original, empty modified)', () => {
    expect(isOneSided(content('const a = 1\n', ''))).toBe(true);
  });

  it('is false for a real modification (both sides present) — a diff IS shown', () => {
    expect(isOneSided(content('const a = 1\n', 'const a = 2\n'))).toBe(false);
  });

  it('is false when there is no content yet, and false for an empty↔empty file (handled as a notice)', () => {
    expect(isOneSided(undefined)).toBe(false);
    expect(isOneSided(content('', ''))).toBe(false);
  });
});

describe('noticeFor — an added file still renders (not a notice)', () => {
  it('returns null for an added file so the single-pane view renders', () => {
    expect(noticeFor(content('', 'const a = 1\n'))).toBeNull();
  });

  it('shows the identical notice only when both sides truly match', () => {
    expect(noticeFor(content('same\n', 'same\n'))).toBe('No changes to show');
  });

  it('still flags binary and too-large before any single-pane decision', () => {
    expect(noticeFor(content('', 'x', { modified: side('x', { binary: true }) }))).toBe('Binary file — not shown');
    expect(noticeFor(content('', 'x', { modified: side('x', { tooLarge: true }) }))).toBe('File is too large to show');
  });
});
