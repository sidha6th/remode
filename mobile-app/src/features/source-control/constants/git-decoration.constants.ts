import { GitDecoration, GitDecorationTone } from '../types/git-changes.types';

export const GIT_STATUS = {
  INDEX_MODIFIED: 0,
  INDEX_ADDED: 1,
  INDEX_DELETED: 2,
  INDEX_RENAMED: 3,
  INDEX_COPIED: 4,
  MODIFIED: 5,
  DELETED: 6,
  UNTRACKED: 7,
  IGNORED: 8,
  INTENT_TO_ADD: 9,
  INTENT_TO_RENAME: 10,
  TYPE_CHANGED: 11,
  ADDED_BY_US: 12,
  ADDED_BY_THEM: 13,
  DELETED_BY_US: 14,
  DELETED_BY_THEM: 15,
  BOTH_ADDED: 16,
  BOTH_DELETED: 17,
  BOTH_MODIFIED: 18
} as const;

export const GIT_STATUS_LETTERS: Readonly<Record<number, string>> = {
  [GIT_STATUS.INDEX_MODIFIED]: 'M',
  [GIT_STATUS.MODIFIED]: 'M',
  [GIT_STATUS.INDEX_ADDED]: 'A',
  [GIT_STATUS.INTENT_TO_ADD]: 'A',
  [GIT_STATUS.INDEX_DELETED]: 'D',
  [GIT_STATUS.DELETED]: 'D',
  [GIT_STATUS.INDEX_RENAMED]: 'R',
  [GIT_STATUS.INTENT_TO_RENAME]: 'R',
  [GIT_STATUS.TYPE_CHANGED]: 'T',
  [GIT_STATUS.UNTRACKED]: 'U',
  [GIT_STATUS.IGNORED]: 'I',
  [GIT_STATUS.INDEX_COPIED]: 'C',
  [GIT_STATUS.ADDED_BY_US]: '!',
  [GIT_STATUS.ADDED_BY_THEM]: '!',
  [GIT_STATUS.DELETED_BY_US]: '!',
  [GIT_STATUS.DELETED_BY_THEM]: '!',
  [GIT_STATUS.BOTH_ADDED]: '!',
  [GIT_STATUS.BOTH_DELETED]: '!',
  [GIT_STATUS.BOTH_MODIFIED]: '!'
};

export const GIT_STATUS_TONES: Readonly<Record<number, GitDecorationTone>> = {
  [GIT_STATUS.INDEX_MODIFIED]: 'stageModified',
  [GIT_STATUS.MODIFIED]: 'modified',
  [GIT_STATUS.TYPE_CHANGED]: 'modified',
  [GIT_STATUS.INDEX_DELETED]: 'stageDeleted',
  [GIT_STATUS.DELETED]: 'deleted',
  [GIT_STATUS.INDEX_ADDED]: 'added',
  [GIT_STATUS.INTENT_TO_ADD]: 'added',
  [GIT_STATUS.INDEX_COPIED]: 'renamed',
  [GIT_STATUS.INDEX_RENAMED]: 'renamed',
  [GIT_STATUS.INTENT_TO_RENAME]: 'renamed',
  [GIT_STATUS.UNTRACKED]: 'untracked',
  [GIT_STATUS.IGNORED]: 'ignored',
  [GIT_STATUS.ADDED_BY_US]: 'conflicting',
  [GIT_STATUS.ADDED_BY_THEM]: 'conflicting',
  [GIT_STATUS.DELETED_BY_US]: 'conflicting',
  [GIT_STATUS.DELETED_BY_THEM]: 'conflicting',
  [GIT_STATUS.BOTH_ADDED]: 'conflicting',
  [GIT_STATUS.BOTH_DELETED]: 'conflicting',
  [GIT_STATUS.BOTH_MODIFIED]: 'conflicting'
};

export const GIT_STRIKETHROUGH: ReadonlySet<number> = new Set<number>([
  GIT_STATUS.DELETED,
  GIT_STATUS.INDEX_DELETED,
  GIT_STATUS.BOTH_DELETED,
  GIT_STATUS.DELETED_BY_US,
  GIT_STATUS.DELETED_BY_THEM
]);

export const GIT_DECORATION_FALLBACK: GitDecoration = {
  letter: '?',
  tone: 'ignored',
  strikeThrough: false
};
