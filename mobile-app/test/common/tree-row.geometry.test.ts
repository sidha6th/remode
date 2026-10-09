import { INDENT, INSET, guideLeft, indentFor } from '../../src/common/components/TreeRow/TreeRow.styles';

describe('TreeRow geometry — a guide must run through its ancestor’s twistie centre', () => {
  it('indents exactly one twistie width per depth', () => {
    expect(indentFor(0)).toBe(INSET);
    expect(indentFor(1)).toBe(INSET + INDENT);
    expect(indentFor(3)).toBe(INSET + 3 * INDENT);
  });

  it('centres each guide in the column its ancestor’s twistie occupies', () => {
    for (let depth = 1; depth <= 6; depth += 1) {
      const ancestor = depth - 1;
      const twistieStart = indentFor(ancestor);
      expect(guideLeft(ancestor)).toBe(twistieStart + INDENT / 2);
    }
  });

  it('keeps every guide clear of the screen edge, so shallow rows still show a line', () => {
    expect(guideLeft(0)).toBeGreaterThan(0);
    expect(INSET).toBeGreaterThan(0);
  });

  it('spaces guides one indent apart, so no two levels collide', () => {
    expect(guideLeft(1) - guideLeft(0)).toBe(INDENT);
    expect(guideLeft(5) - guideLeft(4)).toBe(INDENT);
  });
});
