import { EDITOR_LIMITS } from '../constants/editor.constants';

export interface ContentClass {
  binary: boolean;
  tooLarge: boolean;
}

export function classifyBytes(buffer: Buffer): ContentClass {
  if (buffer.length > EDITOR_LIMITS.MAX_BYTES) {
    return { binary: false, tooLarge: true };
  }
  const end = Math.min(buffer.length, EDITOR_LIMITS.SNIFF_BYTES);
  for (let index = 0; index < end; index++) {
    if (buffer[index] === 0) {
      return { binary: true, tooLarge: false };
    }
  }
  return { binary: false, tooLarge: false };
}
