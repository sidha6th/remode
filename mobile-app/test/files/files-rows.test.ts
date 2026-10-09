import { toFileRows } from '../../src/features/files/helpers/files-rows';
import { dirKey } from '../../src/features/files/controllers/files.store';
import { parentDir, baseName } from '../../src/features/files/helpers/path';
import { FileNode } from '../../src/common/types';

const dir = (name: string, path: string): FileNode => ({ name, path, type: 'directory' });
const file = (name: string, path: string): FileNode => ({ name, path, type: 'file' });

function loaded(): Map<string, FileNode[]> {
  const dirs = new Map<string, FileNode[]>();
  dirs.set(dirKey('w', '/root'), [dir('src', '/root/src'), file('index.ts', '/root/index.ts')]);
  dirs.set(dirKey('w', '/root/src'), [file('a.ts', '/root/src/a.ts')]);
  return dirs;
}

describe('toFileRows — the lazy file tree over the shared flatten machinery', () => {
  it('lists the root directory’s children in received order; directories are branches', () => {
    const rows = toFileRows('w', loaded(), '/root', () => true);
    expect(rows.map((r) => [r.label, r.isBranch, r.depth])).toEqual([
      ['src', true, 0],
      ['index.ts', false, 0]
    ]);
  });

  it('expands a LOADED directory to show its children one level deeper', () => {
    const isCollapsed = (key: string) => key !== dirKey('w', '/root/src');
    const rows = toFileRows('w', loaded(), '/root', isCollapsed);
    expect(rows.map((r) => [r.label, r.depth])).toEqual([
      ['src', 0],
      ['a.ts', 1],
      ['index.ts', 0]
    ]);
  });

  it('shows an expanded-but-UNLOADED directory with no children (children arrive lazily)', () => {
    const partial = new Map<string, FileNode[]>();
    partial.set(dirKey('w', '/root'), [dir('src', '/root/src')]);
    const rows = toFileRows('w', partial, '/root', () => false);
    expect(rows.map((r) => r.label)).toEqual(['src']);
    expect(rows[0].expanded).toBe(true);
  });

  it('returns nothing until the root itself is loaded', () => {
    expect(toFileRows('w', new Map(), '/root', () => false)).toEqual([]);
  });
});

describe('path helpers — parent/base for realtime change routing', () => {
  it('derives the parent directory across posix and windows separators', () => {
    expect(parentDir('/root/src/a.ts')).toBe('/root/src');
    expect(parentDir('C:\\repo\\src\\a.ts')).toBe('C:\\repo\\src');
    expect(parentDir('/a')).toBe('');
  });

  it('derives the base name', () => {
    expect(baseName('/root/src/a.ts')).toBe('a.ts');
    expect(baseName('C:\\repo\\a.ts')).toBe('a.ts');
  });
});
