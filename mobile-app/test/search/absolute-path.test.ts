import { absoluteWorkspacePath } from '../../src/features/search/helpers/absolute-path';

describe('absoluteWorkspacePath — resolves ripgrep-relative results against the workspace root', () => {
  it('joins the workspace root and the relative path', () => {
    expect(absoluteWorkspacePath('/Users/me/repo', 'src/a.ts')).toBe('/Users/me/repo/src/a.ts');
  });

  it('does not double the separator when the root ends with one', () => {
    expect(absoluteWorkspacePath('/Users/me/repo/', 'src/a.ts')).toBe('/Users/me/repo/src/a.ts');
    expect(absoluteWorkspacePath('C:\\repo\\', 'src/a.ts')).toBe('C:\\repo/src/a.ts');
  });

  it('returns the path unchanged when there is no workspace root', () => {
    expect(absoluteWorkspacePath(null, 'src/a.ts')).toBe('src/a.ts');
  });
});
