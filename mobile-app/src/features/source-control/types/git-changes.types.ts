import { FlatRow, GitRepoKind, GitTreeNode } from '../../../common/types';
import { git } from '../../../common/theme';
import { GitSectionId, ScmSectionKind } from '../constants/git-changes.constants';

export type GitDecorationTone = keyof typeof git;

export interface GitDecoration {
  letter: string;
  tone: GitDecorationTone;
  strikeThrough: boolean;
}

export interface GitSection {
  rows: FlatRow<GitTreeNode>[];
  count: number;
}

export interface ScmSection {
  kind: ScmSectionKind;
  key: string;
  title: string;
  root: string;
  repoName: string;
  repoDescription: string;
  repoKind: GitRepoKind;
  branch: string;
  groupId?: GitSectionId;
  staged: boolean;
  count: number;
  collapsed: boolean;
  depth: number;
  data: FlatRow<GitTreeNode>[];
}
