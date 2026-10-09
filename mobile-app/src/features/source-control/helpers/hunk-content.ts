import { DIFF_HUNK_MSG, DiffHunkKind } from '../constants/diff.constants';
import { GitContentPayload } from '../../../common/types';

export interface HunkRange {
  fromA: number;
  toA: number;
  fromB: number;
  toB: number;
}

export interface HunkMessage extends HunkRange {
  type: DiffHunkKind;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function hunkKind(value: unknown): DiffHunkKind | null {
  if (value === DIFF_HUNK_MSG.STAGE) {
    return DIFF_HUNK_MSG.STAGE;
  }
  return value === DIFF_HUNK_MSG.REVERT ? DIFF_HUNK_MSG.REVERT : null;
}

export function parseHunkMessage(raw: string): HunkMessage | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(value)) {
    return null;
  }
  const type = hunkKind(value.type);
  const { fromA, toA, fromB, toB } = value;
  if (!type || [fromA, toA, fromB, toB].some((n) => typeof n !== 'number')) {
    return null;
  }
  return { type, fromA, toA, fromB, toB } as HunkMessage;
}

export function spliceHunk(kind: DiffHunkKind, content: GitContentPayload, range: HunkRange): string {
  const a = content.original.text;
  const b = content.modified.text;
  if (kind === DIFF_HUNK_MSG.STAGE) {
    return a.slice(0, range.fromA) + b.slice(range.fromB, range.toB) + a.slice(range.toA);
  }
  return b.slice(0, range.fromB) + a.slice(range.fromA, range.toA) + b.slice(range.toB);
}
