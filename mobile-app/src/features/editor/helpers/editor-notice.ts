import { EditorContent } from '../../../common/types';
import { EDITOR_TEXT } from '../constants/editor.constants';

export function editorNotice(active: string | null, content: EditorContent | undefined): string | null {
  if (!active) {
    return EDITOR_TEXT.none;
  }
  if (!content) {
    return EDITOR_TEXT.loading;
  }
  if (content.binary) {
    return EDITOR_TEXT.binary;
  }
  if (content.tooLarge) {
    return EDITOR_TEXT.tooLarge;
  }
  return null;
}
