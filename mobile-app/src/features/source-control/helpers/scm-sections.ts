import { GitRepoTree, GitTreePayload } from '../../../common/types';
import {
  GIT_GROUP_SPECS,
  GitViewMode,
  SCM_SECTION_KINDS
} from '../constants/git-changes.constants';
import { ScmSection } from '../types/git-changes.types';
import { countFiles, repoKey, sectionKey, toRows } from './git-rows';

export { SCM_SECTION_KINDS };

type GitGroupSpec = (typeof GIT_GROUP_SPECS)[number];

function repoSection(repo: GitRepoTree, key: string, collapsed: boolean): ScmSection {
  return {
    kind: SCM_SECTION_KINDS.REPO,
    key,
    title: repo.name,
    root: repo.root,
    repoName: repo.name,
    repoDescription: repo.description,
    repoKind: repo.kind,
    branch: repo.branch,
    staged: false,
    count: 0,
    collapsed,
    depth: 0,
    data: []
  };
}

function groupSection(
  repo: GitRepoTree,
  spec: GitGroupSpec,
  window: string,
  mode: GitViewMode,
  isCollapsed: (key: string) => boolean,
  depthOffset: number
): ScmSection | null {
  const nodes = repo[spec.id];
  const count = countFiles(nodes);
  if (spec.hideWhenEmpty && count === 0) {
    return null;
  }
  const key = sectionKey(window, repo.root, spec.id);
  const collapsed = isCollapsed(key);
  return {
    kind: SCM_SECTION_KINDS.GROUP,
    key,
    title: spec.title,
    root: repo.root,
    repoName: repo.name,
    repoDescription: repo.description,
    repoKind: repo.kind,
    branch: repo.branch,
    groupId: spec.id,
    staged: spec.staged,
    count,
    collapsed,
    depth: depthOffset,
    data: collapsed ? [] : toRows(nodes, window, repo.root, spec.id, mode, isCollapsed, depthOffset)
  };
}

export function toScmSections(
  payload: GitTreePayload | undefined,
  window: string,
  mode: GitViewMode,
  isCollapsed: (key: string) => boolean
): ScmSection[] {
  const repos = payload?.available ? payload.repositories : [];
  const multi = repos.length > 1;
  const depthOffset = multi ? 1 : 0;
  const sections: ScmSection[] = [];
  for (const repo of repos) {
    if (multi) {
      const key = repoKey(window, repo.root);
      const collapsed = isCollapsed(key);
      sections.push(repoSection(repo, key, collapsed));
      if (collapsed) {
        continue;
      }
    }
    for (const spec of GIT_GROUP_SPECS) {
      const section = groupSection(repo, spec, window, mode, isCollapsed, depthOffset);
      if (section) {
        sections.push(section);
      }
    }
  }
  return sections;
}
