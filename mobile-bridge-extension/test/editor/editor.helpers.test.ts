import { describe, expect, it } from 'vitest';
import { dedupeEditors } from '../../src/features/editor/helpers/open-editors';
import { classifyBytes } from '../../src/features/editor/helpers/content-guard';

describe('dedupeEditors', () => {
  it('dedupes the same file across tab groups, OR-ing active, attaching dirty', () => {
    const tabs = [
      { path: '/a.ts', name: 'a.ts', active: false },
      { path: '/b.ts', name: 'b.ts', active: true },
      { path: '/a.ts', name: 'a.ts', active: true }
    ];
    expect(dedupeEditors(tabs, new Set(['/b.ts']))).toEqual([
      { path: '/a.ts', name: 'a.ts', active: true, dirty: false },
      { path: '/b.ts', name: 'b.ts', active: true, dirty: true }
    ]);
  });
});

describe('classifyBytes', () => {
  it('flags a NUL byte as binary', () => {
    expect(classifyBytes(Buffer.from([104, 0, 105]))).toEqual({ binary: true, tooLarge: false });
  });

  it('flags nothing for normal text', () => {
    expect(classifyBytes(Buffer.from('const a = 1'))).toEqual({ binary: false, tooLarge: false });
  });

  it('flags a file over the size cap as tooLarge', () => {
    expect(classifyBytes(Buffer.alloc(11 * 1024 * 1024))).toEqual({ binary: false, tooLarge: true });
  });
});
