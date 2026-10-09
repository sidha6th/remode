import { GIT_NODE_TYPES, GIT_REPO_KINDS } from '../../../common/constants/protocol.constants';
import { GitContentPayload, GitFileSide, GitRepoTree, GitTreeNode, GitTreePayload } from '../../../common/types';
import { isRecord } from './socket-event.guards';

function isGitNodeType(value: unknown): value is GitTreeNode['type'] {
  return value === GIT_NODE_TYPES.DIR || value === GIT_NODE_TYPES.FILE;
}

export function isGitTreeNode(value: unknown): value is GitTreeNode {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    typeof value.path === 'string' &&
    isGitNodeType(value.type) &&
    (value.status === undefined || typeof value.status === 'number') &&
    (value.staged === undefined || typeof value.staged === 'boolean') &&
    (value.children === undefined || (Array.isArray(value.children) && value.children.every(isGitTreeNode)))
  );
}

function isNodeForest(value: unknown): value is GitTreeNode[] {
  return Array.isArray(value) && value.every(isGitTreeNode);
}

function isGitRepoKind(value: unknown): value is GitRepoTree['kind'] {
  return (
    value === GIT_REPO_KINDS.REPOSITORY ||
    value === GIT_REPO_KINDS.WORKTREE ||
    value === GIT_REPO_KINDS.SUBMODULE
  );
}

function isGitRepoTree(value: unknown): value is GitRepoTree {
  return (
    isRecord(value) &&
    typeof value.root === 'string' &&
    typeof value.name === 'string' &&
    typeof value.description === 'string' &&
    typeof value.branch === 'string' &&
    isGitRepoKind(value.kind) &&
    isNodeForest(value.merge) &&
    isNodeForest(value.staged) &&
    isNodeForest(value.working)
  );
}

export function isGitTreePayload(value: unknown): value is GitTreePayload {
  return (
    isRecord(value) &&
    typeof value.available === 'boolean' &&
    Array.isArray(value.repositories) &&
    value.repositories.every(isGitRepoTree)
  );
}

function isGitFileSide(value: unknown): value is GitFileSide {
  return (
    isRecord(value) &&
    typeof value.text === 'string' &&
    typeof value.bytes === 'number' &&
    typeof value.binary === 'boolean' &&
    typeof value.tooLarge === 'boolean'
  );
}

export function isGitContentPayload(value: unknown): value is GitContentPayload {
  return (
    isRecord(value) &&
    typeof value.root === 'string' &&
    typeof value.path === 'string' &&
    typeof value.staged === 'boolean' &&
    typeof value.status === 'number' &&
    isGitFileSide(value.original) &&
    isGitFileSide(value.modified)
  );
}
