import { theme } from '../src/common/theme';
import { color, spacing, radius, font, layout, terminal } from '../src/common/theme/tokens';

describe('theme', () => {
  it('bundles every token group', () => {
    expect(theme).toEqual({ color, spacing, radius, font, layout, terminal });
  });

  it('exposes hex colors for every color token', () => {
    Object.values(color).forEach((value) => expect(value).toMatch(/^#[0-9a-f]{6}$/i));
  });

  it('keeps the spacing scale strictly ascending', () => {
    const scale = [spacing.xs, spacing.sm, spacing.md, spacing.lg, spacing.xl, spacing.xxl];
    const ascending = scale.every((v, i) => i === 0 || v > scale[i - 1]);
    expect(ascending).toBe(true);
  });
});
