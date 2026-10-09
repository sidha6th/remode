import * as path from 'path';

export interface RepoLabel {
  name: string;
  description: string;
}

export function repoLabels(roots: string[], relative: (dir: string) => string): Map<string, RepoLabel> {
  const byBase = new Map<string, string[]>();
  for (const root of roots) {
    const base = path.basename(root);
    const group = byBase.get(base) ?? [];
    group.push(root);
    byBase.set(base, group);
  }
  const labels = new Map<string, RepoLabel>();
  for (const [base, group] of byBase) {
    for (const root of group) {
      labels.set(root, {
        name: base,
        description: group.length > 1 ? relative(path.dirname(root)) : ''
      });
    }
  }
  return labels;
}
