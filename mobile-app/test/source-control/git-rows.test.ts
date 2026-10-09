import { countFiles, directoryOf, toRows } from '../../src/features/source-control/helpers/git-rows';
import { statusDecoration } from '../../src/features/source-control/helpers/git-status';
import { GIT_VIEW_MODES } from '../../src/features/source-control/constants/git-changes.constants';
import { GIT_STATUS } from '../../src/features/source-control/constants/git-decoration.constants';
import { GitTreeNode } from '../../src/common/types';

function file(name: string, path: string, status: number): GitTreeNode {
  return { name, path, type: 'file', status, staged: false };
}

function dir(name: string, path: string, children: GitTreeNode[]): GitTreeNode {
  return { name, path, type: 'dir', children };
}

const forest: GitTreeNode[] = [
  dir('src', 'src', [
    file('z.ts', 'src/z.ts', GIT_STATUS.MODIFIED),
    dir('nested', 'src/nested', [file('b.ts', 'src/nested/b.ts', GIT_STATUS.INDEX_ADDED)])
  ]),
  file('README.md', 'README.md', GIT_STATUS.UNTRACKED)
];

const expanded = () => false;

describe('toRows — the git adapter over the shared tree model', () => {
  it('list mode: files only, sorted by path (VS Code default)', () => {
    const rows = toRows(forest, 'w1', 'r', 'working', GIT_VIEW_MODES.LIST, expanded);
    expect(rows.map((row) => row.node.path)).toEqual(['README.md', 'src/nested/b.ts', 'src/z.ts']);
    expect(rows.every((row) => row.depth === 1 && !row.isBranch)).toBe(true);
  });

  it('tree mode: directories BEFORE files at each level, then name order (VS Code SCMTreeSorter)', () => {
    const rows = toRows(forest, 'w1', 'r', 'working', GIT_VIEW_MODES.TREE, expanded);
    expect(rows.map((row) => [row.label, row.depth, row.isBranch])).toEqual([
      ['src', 1, true],
      ['nested', 2, true],
      ['b.ts', 3, false],
      ['z.ts', 2, false],
      ['README.md', 1, false]
    ]);
  });

  it('sorts like VS Code: directories first, then case-insensitive + natural-numeric names', () => {
    const nodes: GitTreeNode[] = [
      file('Zed.ts', 'Zed.ts', GIT_STATUS.MODIFIED),
      dir('lib', 'lib', [
        file('file10.ts', 'lib/file10.ts', GIT_STATUS.MODIFIED),
        file('file2.ts', 'lib/file2.ts', GIT_STATUS.MODIFIED)
      ]),
      file('apple.ts', 'apple.ts', GIT_STATUS.MODIFIED)
    ];
    const openLib = (key: string) => key !== 'w1/r/working/lib';
    const rows = toRows(nodes, 'w1', 'r', 'working', GIT_VIEW_MODES.TREE, openLib);
    expect(rows.map((row) => row.label)).toEqual(['lib', 'file2.ts', 'file10.ts', 'apple.ts', 'Zed.ts']);
  });

  it('tree mode compacts a single-child chain, keyed by its deepest directory', () => {
    const chain = [dir('a', 'a', [dir('b', 'a/b', [file('x.ts', 'a/b/x.ts', GIT_STATUS.MODIFIED)])])];
    const rows = toRows(chain, 'w1', 'r', 'working', GIT_VIEW_MODES.TREE, expanded);
    expect(rows[0]).toMatchObject({ label: 'a/b', key: 'w1/r/working/a/b', isBranch: true });
  });

  it('namespaces keys by section so the same path collapses independently in each', () => {
    const staged = toRows(forest, 'w1', 'r', 'staged', GIT_VIEW_MODES.TREE, expanded);
    const working = toRows(forest, 'w1', 'r', 'working', GIT_VIEW_MODES.TREE, expanded);
    expect(staged[0].key).toBe('w1/r/staged/src');
    expect(working[0].key).toBe('w1/r/working/src');
  });

  it('hides the children of a collapsed directory (directory sorts before the file)', () => {
    const rows = toRows(forest, 'w1', 'r', 'working', GIT_VIEW_MODES.TREE, (key) => key === 'w1/r/working/src');
    expect(rows.map((row) => row.label)).toEqual(['src', 'README.md']);
  });

  it('scopes keys by WINDOW so two VS Code windows cannot share collapse state', () => {
    const a = toRows(forest, 'winA', 'r', 'working', GIT_VIEW_MODES.TREE, expanded);
    const b = toRows(forest, 'winB', 'r', 'working', GIT_VIEW_MODES.TREE, expanded);
    expect(a[0].key).toBe('winA/r/working/src');
    expect(b[0].key).toBe('winB/r/working/src');
    expect(a[0].key).not.toBe(b[0].key);
  });

  it('starts rows one level below the section header, which is itself a depth-0 TreeRow', () => {
    const list = toRows(forest, 'w1', 'r', 'working', GIT_VIEW_MODES.LIST, expanded);
    const tree = toRows(forest, 'w1', 'r', 'working', GIT_VIEW_MODES.TREE, expanded);
    expect(Math.min(...list.map((row) => row.depth))).toBe(1);
    expect(Math.min(...tree.map((row) => row.depth))).toBe(1);
  });

  it('counts files only, so a section badge never counts directories', () => {
    expect(countFiles(forest)).toBe(3);
  });

  it('splits a directory off a path for the list-mode description', () => {
    expect(directoryOf('src/nested/b.ts')).toBe('src/nested');
    expect(directoryOf('README.md')).toBe('');
  });
});

describe('statusDecoration — matches VS Code Resource.getStatusLetter/getStatusColor', () => {
  it('maps letters and tones, including staged variants and conflicts', () => {
    expect(statusDecoration(GIT_STATUS.INDEX_MODIFIED)).toMatchObject({ letter: 'M', tone: 'stageModified' });
    expect(statusDecoration(GIT_STATUS.MODIFIED)).toMatchObject({ letter: 'M', tone: 'modified' });
    expect(statusDecoration(GIT_STATUS.INDEX_DELETED)).toMatchObject({ letter: 'D', tone: 'stageDeleted' });
    expect(statusDecoration(GIT_STATUS.UNTRACKED)).toMatchObject({ letter: 'U', tone: 'untracked' });
    expect(statusDecoration(GIT_STATUS.IGNORED)).toMatchObject({ letter: 'I', tone: 'ignored' });
    expect(statusDecoration(GIT_STATUS.BOTH_MODIFIED)).toMatchObject({ letter: '!', tone: 'conflicting' });
  });

  it('strikes through exactly the deleted states', () => {
    expect(statusDecoration(GIT_STATUS.DELETED).strikeThrough).toBe(true);
    expect(statusDecoration(GIT_STATUS.INDEX_DELETED).strikeThrough).toBe(true);
    expect(statusDecoration(GIT_STATUS.MODIFIED).strikeThrough).toBe(false);
  });

  it('falls back instead of throwing on an unknown status', () => {
    expect(statusDecoration(999)).toEqual({ letter: '?', tone: 'ignored', strikeThrough: false });
    expect(statusDecoration(undefined)).toEqual({ letter: '?', tone: 'ignored', strikeThrough: false });
  });
});

describe('statusDecoration — referential stability (what makes memo(ChangeRow) work)', () => {
  it('returns the SAME object for the same status, so row props stay stable across re-renders', () => {
    expect(statusDecoration(GIT_STATUS.MODIFIED)).toBe(statusDecoration(GIT_STATUS.MODIFIED));
    expect(statusDecoration(GIT_STATUS.INDEX_ADDED)).toBe(statusDecoration(GIT_STATUS.INDEX_ADDED));
    expect(statusDecoration(undefined)).toBe(statusDecoration(undefined));
    expect(statusDecoration(999)).toBe(statusDecoration(12345));
  });

  it('still distinguishes different statuses', () => {
    expect(statusDecoration(GIT_STATUS.MODIFIED)).not.toBe(statusDecoration(GIT_STATUS.DELETED));
    expect(statusDecoration(GIT_STATUS.INDEX_MODIFIED).tone).not.toBe(statusDecoration(GIT_STATUS.MODIFIED).tone);
  });
});
