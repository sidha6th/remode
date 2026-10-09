import { createStore } from '../../../common/controllers';
import { editorKey } from './editor-content.store';

export interface EditorHighlight {
  line: number;
  from: number;
  to: number;
}

export interface EditorHighlightsState {
  highlights: Record<string, EditorHighlight[]>;
  set(window: string, path: string, ranges: EditorHighlight[]): void;
  clearAll(): void;
}

export const useEditorHighlights = createStore<EditorHighlightsState>((set) => ({
  highlights: {},

  set: (window, path, ranges) =>
    set((state) => ({ highlights: { ...state.highlights, [editorKey(window, path)]: ranges } })),

  clearAll: () => set({ highlights: {} })
}));
