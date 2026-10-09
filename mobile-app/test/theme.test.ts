import { theme } from '../src/common/theme';
import { color, diff, git, search, spacing, radius, font, layout, syntax, terminal } from '../src/common/theme/tokens';

describe('theme', () => {
  it('bundles every token group', () => {
    expect(theme).toEqual({ color, diff, git, search, spacing, radius, font, layout, syntax, terminal });
  });

  it('uses clearly-visible green/red full-line diff fills (stronger than VS Code’s ~20% so they read on a phone)', () => {
    expect(diff.insertedLine).toMatch(/^#2ea043[0-9a-f]{2}$/);
    expect(diff.removedLine).toMatch(/^#f85149[0-9a-f]{2}$/);
    expect(diff.insertedText).toMatch(/^#2ea043[0-9a-f]{2}$/);
    expect(diff.removedText).toMatch(/^#f85149[0-9a-f]{2}$/);
    expect(Object.values(diff).every((value) => /^#[0-9a-f]{6,8}$/i.test(value))).toBe(true);
  });

  it('exposes hex colors for every color token', () => {
    Object.values(color).forEach((value) => expect(value).toMatch(/^#[0-9a-f]{6}([0-9a-f]{2})?$/i));
  });

  it('carries VS Code’s gitDecoration dark-theme colors verbatim', () => {
    Object.values(git).forEach((value) => expect(value).toMatch(/^#[0-9a-f]{6}$/i));
    expect(git.added).toBe('#81b88b');
    expect(git.modified).toBe('#e2c08d');
    expect(git.deleted).toBe('#c74e39');
    expect(git.untracked).toBe('#73c991');
    expect(git.conflicting).toBe('#e4676b');
  });

  it('keeps the spacing scale strictly ascending', () => {
    const scale = [spacing.xs, spacing.sm, spacing.md, spacing.lg, spacing.xl, spacing.xxl];
    const ascending = scale.every((v, i) => i === 0 || v > scale[i - 1]);
    expect(ascending).toBe(true);
  });
});
