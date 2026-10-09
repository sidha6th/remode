import { FlatRow, FlattenOptions, TreeSource } from '../types/tree.types';

function compactChain<T>(node: T, source: TreeSource<T>, separator: string): { label: string; tail: T } {
  let tail = node;
  let label = source.getLabel(node);
  for (;;) {
    const children = source.getChildren(tail);
    if (children?.length !== 1 || !source.isBranch(children[0])) {
      return { label, tail };
    }
    tail = children[0];
    label = `${label}${separator}${source.getLabel(tail)}`;
  }
}

function leafRow<T>(node: T, source: TreeSource<T>, depth: number): FlatRow<T> {
  return {
    key: source.getKey(node),
    node,
    label: source.getLabel(node),
    depth,
    isBranch: false,
    expanded: false
  };
}

export function flattenTree<T>(
  nodes: T[],
  source: TreeSource<T>,
  options: FlattenOptions<T>
): FlatRow<T>[] {
  const rows: FlatRow<T>[] = [];
  const separator = options.separator ?? '';

  function collect(list: T[], depth: number): void {
    const ordered = options.compare ? [...list].sort(options.compare) : list;
    for (const node of ordered) {
      if (!source.isBranch(node)) {
        rows.push(leafRow(node, source, depth));
        continue;
      }
      const { label, tail } = options.compact
        ? compactChain(node, source, separator)
        : { label: source.getLabel(node), tail: node };
      const key = source.getKey(tail);
      const expanded = !options.isCollapsed(key);
      rows.push({ key, node: tail, label, depth, isBranch: true, expanded });
      if (expanded) {
        collect(source.getChildren(tail) ?? [], depth + 1);
      }
    }
  }

  collect(nodes, options.baseDepth ?? 0);
  return rows;
}

export function flattenLeaves<T>(nodes: T[], source: TreeSource<T>, baseDepth = 0): FlatRow<T>[] {
  const rows: FlatRow<T>[] = [];

  function walk(list: T[]): void {
    for (const node of list) {
      if (source.isBranch(node)) {
        walk(source.getChildren(node) ?? []);
        continue;
      }
      rows.push(leafRow(node, source, baseDepth));
    }
  }

  walk(nodes);
  return rows;
}

export function countLeaves<T>(nodes: T[], source: TreeSource<T>): number {
  return nodes.reduce(
    (total, node) =>
      total + (source.isBranch(node) ? countLeaves(source.getChildren(node) ?? [], source) : 1),
    0
  );
}
