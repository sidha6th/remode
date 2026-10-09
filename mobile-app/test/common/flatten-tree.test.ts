import { countLeaves, flattenLeaves, flattenTree } from '../../src/common/helpers/flatten-tree';
import { TreeSource } from '../../src/common/types';

interface Node {
  name: string;
  path: string;
  branch: boolean;
  children?: Node[];
}

const branch = (name: string, path: string, children: Node[]): Node => ({ name, path, branch: true, children });
const leaf = (name: string, path: string): Node => ({ name, path, branch: false });

const source: TreeSource<Node> = {
  getKey: (node) => node.path,
  getLabel: (node) => node.name,
  getChildren: (node) => node.children,
  isBranch: (node) => node.branch
};

const expandedAll = () => false;

const tree: Node[] = [
  branch('src', 'src', [leaf('z.ts', 'src/z.ts'), branch('nested', 'src/nested', [leaf('b.ts', 'src/nested/b.ts')])]),
  leaf('README.md', 'README.md')
];

describe('flattenTree — the generic tree model shared by every tree UI', () => {
  it('walks depth-first, assigning depth and marking branches expanded', () => {
    const rows = flattenTree(tree, source, { isCollapsed: expandedAll });
    expect(rows.map((row) => [row.label, row.depth, row.isBranch])).toEqual([
      ['src', 0, true],
      ['z.ts', 1, false],
      ['nested', 1, true],
      ['b.ts', 2, false],
      ['README.md', 0, false]
    ]);
  });

  it('orders siblings with the supplied comparator', () => {
    const rows = flattenTree(tree, source, {
      isCollapsed: expandedAll,
      compare: (left, right) => left.name.localeCompare(right.name)
    });
    expect(rows[0].label).toBe('README.md');
  });

  it('omits the children of a collapsed branch and marks it collapsed', () => {
    const rows = flattenTree(tree, source, { isCollapsed: (key) => key === 'src' });
    expect(rows.map((row) => row.label)).toEqual(['src', 'README.md']);
    expect(rows[0].expanded).toBe(false);
  });

  it('collapses a nested branch without hiding its siblings', () => {
    const rows = flattenTree(tree, source, { isCollapsed: (key) => key === 'src/nested' });
    expect(rows.map((row) => row.label)).toEqual(['src', 'z.ts', 'nested', 'README.md']);
  });

  it('compacts a single-child branch chain and keys it by the DEEPEST node', () => {
    const chain = [branch('a', 'a', [branch('b', 'a/b', [branch('c', 'a/b/c', [leaf('x.ts', 'a/b/c/x.ts')])])])];
    const rows = flattenTree(chain, source, { isCollapsed: expandedAll, compact: true, separator: '/' });
    expect(rows[0]).toMatchObject({ label: 'a/b/c', key: 'a/b/c', depth: 0, isBranch: true });
    expect(rows[1]).toMatchObject({ label: 'x.ts', depth: 1 });
  });

  it('never compacts a branch with more than one child, or one holding a single leaf', () => {
    const rows = flattenTree(tree, source, { isCollapsed: expandedAll, compact: true, separator: '/' });
    expect(rows.map((row) => row.label)).toContain('src');
    expect(rows.map((row) => row.label)).toContain('nested');
  });

  it('leaves the tree untouched when compaction is off', () => {
    const chain = [branch('a', 'a', [branch('b', 'a/b', [leaf('x.ts', 'a/b/x.ts')])])];
    expect(flattenTree(chain, source, { isCollapsed: expandedAll }).map((r) => r.label)).toEqual(['a', 'b', 'x.ts']);
  });
});

describe('flattenLeaves / countLeaves', () => {
  it('collects only leaves, all at depth 0', () => {
    const rows = flattenLeaves(tree, source);
    expect(rows.map((row) => row.label)).toEqual(['z.ts', 'b.ts', 'README.md']);
    expect(rows.every((row) => row.depth === 0 && !row.isBranch)).toBe(true);
  });

  it('counts leaves, never branches', () => {
    expect(countLeaves(tree, source)).toBe(3);
    expect(countLeaves([], source)).toBe(0);
  });
});

describe('baseDepth — rows nested under an existing row (e.g. an SCM section header)', () => {
  it('offsets every depth, keeping relative nesting intact', () => {
    const rows = flattenTree(tree, source, { isCollapsed: expandedAll, baseDepth: 1 });
    expect(rows.map((row) => [row.label, row.depth])).toEqual([
      ['src', 1],
      ['z.ts', 2],
      ['nested', 2],
      ['b.ts', 3],
      ['README.md', 1]
    ]);
  });

  it('offsets flattened leaves too, so list mode lines up with tree mode', () => {
    expect(flattenLeaves(tree, source, 1).every((row) => row.depth === 1)).toBe(true);
  });

  it('defaults to 0 so a standalone tree is unaffected', () => {
    expect(flattenTree(tree, source, { isCollapsed: expandedAll })[0].depth).toBe(0);
    expect(flattenLeaves(tree, source)[0].depth).toBe(0);
  });
});
