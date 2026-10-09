import { GIT_CONTENT } from '../constants/git.constants';
import { GitFileSide } from '../types/git.types';

const NUL_BYTE = 0;

export const ABSENT_SIDE: GitFileSide = { text: '', bytes: 0, binary: false, tooLarge: false };

export function toFileSide(bytes: Uint8Array): GitFileSide {
  const size = bytes.byteLength;
  if (size > GIT_CONTENT.MAX_BYTES) {
    return { text: '', bytes: size, binary: false, tooLarge: true };
  }
  if (isBinary(bytes)) {
    return { text: '', bytes: size, binary: true, tooLarge: false };
  }
  return { text: new TextDecoder().decode(bytes), bytes: size, binary: false, tooLarge: false };
}

function isBinary(bytes: Uint8Array): boolean {
  const limit = Math.min(bytes.byteLength, GIT_CONTENT.SNIFF_BYTES);
  for (let index = 0; index < limit; index += 1) {
    if (bytes[index] === NUL_BYTE) {
      return true;
    }
  }
  return false;
}
