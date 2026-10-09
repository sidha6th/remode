import { createStore } from '../../../common/controllers';
import { EditorContent } from '../../../common/types';
import { PATH_SEP } from '../../../common/constants/protocol.constants';

export interface EditorContentState {
  contents: Map<string, EditorContent>;
  setContent(window: string, content: EditorContent): void;
}

export function editorKey(window: string, path: string): string {
  return `${window}${PATH_SEP}${path}`;
}

export const useEditorContent = createStore<EditorContentState>((set) => ({
  contents: new Map<string, EditorContent>(),

  setContent: (window, content) =>
    set((state) => ({
      contents: new Map(state.contents).set(editorKey(window, content.path), content)
    }))
}));
