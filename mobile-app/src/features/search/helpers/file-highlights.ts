import { SearchFileResult } from '../../../common/types';
import { EditorHighlight } from '../../editor/controllers/editor-highlights.store';

export function fileHighlights(file: SearchFileResult | undefined): EditorHighlight[] {
  if (!file) {
    return [];
  }
  const highlights: EditorHighlight[] = [];
  for (const match of file.matches) {
    for (const range of match.ranges) {
      highlights.push({ line: match.line, from: range.start, to: range.end });
    }
  }
  return highlights;
}
