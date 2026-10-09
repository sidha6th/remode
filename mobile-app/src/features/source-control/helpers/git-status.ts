import { GIT_DECORATION_FALLBACK, GIT_STATUS_LETTERS, GIT_STATUS_TONES, GIT_STRIKETHROUGH } from '../constants/git-decoration.constants';
import { GitDecoration } from '../types/git-changes.types';

const CACHE = new Map<number, GitDecoration>();

export function statusDecoration(status?: number): GitDecoration {
  if (status === undefined) {
    return GIT_DECORATION_FALLBACK;
  }
  const cached = CACHE.get(status);
  if (cached) {
    return cached;
  }
  const letter = GIT_STATUS_LETTERS[status];
  const tone = GIT_STATUS_TONES[status];
  if (!letter || !tone) {
    return GIT_DECORATION_FALLBACK;
  }
  const decoration: GitDecoration = { letter, tone, strikeThrough: GIT_STRIKETHROUGH.has(status) };
  CACHE.set(status, decoration);
  return decoration;
}
