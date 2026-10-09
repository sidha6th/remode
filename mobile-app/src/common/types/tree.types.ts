export interface TreeSource<T> {
  getKey(node: T): string;
  getLabel(node: T): string;
  getChildren(node: T): T[] | undefined;
  isBranch(node: T): boolean;
}

export interface FlatRow<T> {
  key: string;
  node: T;
  label: string;
  depth: number;
  isBranch: boolean;
  expanded: boolean;
}

export interface FlattenOptions<T> {
  isCollapsed(key: string): boolean;
  compact?: boolean;
  separator?: string;
  baseDepth?: number;
  compare?(left: T, right: T): number;
}
