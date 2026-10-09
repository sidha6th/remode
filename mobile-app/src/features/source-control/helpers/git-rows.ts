import { GIT_NODE_TYPES, PATH_SEP } from '../../../common/constants/protocol.constants';
import { compareFileNames, countLeaves, flattenLeaves, flattenTree } from '../../../common/helpers';
import { FlatRow, GitTreeNode, TreeSource } from '../../../common/types';
import {
  GIT_SECTIONS,
  GIT_TREE_LAYOUT,
  GIT_VIEW_MODES,
  GitSectionId,
  GitViewMode
} from '../constants/git-changes.constants';

export type GitFlatRow = FlatRow<GitTreeNode>;

export function repoKey(window: string, root: string): string {
  return `${window}${PATH_SEP}${root}`;
}

export function sectionKey(window: string, root: string, section: GitSectionId): string {
  return `${repoKey(window, root)}${PATH_SEP}${section}`;
}

export function gitTreeSource(window: string, root: string, section: GitSectionId): TreeSource<GitTreeNode> {
  return {
    getKey: (node) => `${sectionKey(window, root, section)}${PATH_SEP}${node.path}`,
    getLabel: (node) => node.name,
    getChildren: (node) => node.children,
    isBranch: (node) => node.type === GIT_NODE_TYPES.DIR
  };
}

export function directoryOf(path: string): string {
  const cut = path.lastIndexOf(PATH_SEP);
  return cut === -1 ? '' : path.slice(0, cut);
}

function byNode(left: GitTreeNode, right: GitTreeNode): number {
  const leftDir = left.type === GIT_NODE_TYPES.DIR;
  const rightDir = right.type === GIT_NODE_TYPES.DIR;
  if (leftDir !== rightDir) {
    return leftDir ? -1 : 1;
  }
  return compareFileNames(left.name, right.name);
}

function byPath(left: GitFlatRow, right: GitFlatRow): number {
  return compareFileNames(left.node.path, right.node.path);
}

export function toRows(
  nodes: GitTreeNode[],
  window: string,
  root: string,
  section: GitSectionId,
  mode: GitViewMode,
  isCollapsed: (key: string) => boolean,
  depthOffset = 0
): GitFlatRow[] {
  const source = gitTreeSource(window, root, section);
  const baseDepth = GIT_TREE_LAYOUT.SECTION_CHILD_DEPTH + depthOffset;
  if (mode === GIT_VIEW_MODES.TREE) {
    return flattenTree(nodes, source, {
      isCollapsed,
      compact: true,
      separator: PATH_SEP,
      baseDepth,
      compare: byNode
    });
  }
  return flattenLeaves(nodes, source, baseDepth).sort(byPath);
}

export function countFiles(nodes: GitTreeNode[]): number {
  return countLeaves(nodes, gitTreeSource('', '', GIT_SECTIONS.WORKING));
}
