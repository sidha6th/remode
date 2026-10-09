import { GIT_NODE_TYPES, PATH_SEP } from '../constants/git.constants';
import { GitFileChange, GitTreeNode } from '../types/git.types';

export function buildChangeForest(files: GitFileChange[]): GitTreeNode[] {
  const roots: GitTreeNode[] = [];
  const childrenOf = new Map<string, GitTreeNode[]>();

  for (const file of files) {
    const segments = file.path.split(PATH_SEP);
    const fileName = segments.pop() ?? file.path;
    let siblings = roots;
    let prefix = '';

    for (const segment of segments) {
      prefix = prefix ? prefix + PATH_SEP + segment : segment;
      const existing = childrenOf.get(prefix);
      if (existing) {
        siblings = existing;
        continue;
      }
      const children: GitTreeNode[] = [];
      siblings.push({ name: segment, path: prefix, type: GIT_NODE_TYPES.DIR, children });
      childrenOf.set(prefix, children);
      siblings = children;
    }

    siblings.push({
      name: fileName,
      path: file.path,
      type: GIT_NODE_TYPES.FILE,
      status: file.status,
      staged: file.staged
    });
  }

  return roots;
}
