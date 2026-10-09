import { GitContentPayload } from '../../../common/types';
import { DIFF_TEXT } from '../constants/diff.constants';

export function noticeFor(content: GitContentPayload | undefined): string | null {
  if (!content) {
    return DIFF_TEXT.loading;
  }
  if (content.original.binary || content.modified.binary) {
    return DIFF_TEXT.binary;
  }
  if (content.original.tooLarge || content.modified.tooLarge) {
    return DIFF_TEXT.tooLarge;
  }
  return content.original.text === content.modified.text ? DIFF_TEXT.identical : null;
}

export function isOneSided(content: GitContentPayload | undefined): boolean {
  if (!content) {
    return false;
  }
  const originalEmpty = content.original.text === '';
  const modifiedEmpty = content.modified.text === '';
  return originalEmpty !== modifiedEmpty;
}
