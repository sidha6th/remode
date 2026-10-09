import { createStore } from '../../../common/controllers';
import { editorKey } from './editor-content.store';

export interface EditorReveal {
  line: number;
  from?: number;
  to?: number;
}

export interface EditorRevealState {
  reveals: Record<string, EditorReveal>;
  set(window: string, path: string, reveal: EditorReveal): void;
  clear(window: string, path: string): void;
}

export const useEditorReveal = createStore<EditorRevealState>((set) => ({
  reveals: {},

  set: (window, path, reveal) =>
    set((state) => ({ reveals: { ...state.reveals, [editorKey(window, path)]: reveal } })),

  clear: (window, path) =>
    set((state) => {
      const reveals = { ...state.reveals };
      delete reveals[editorKey(window, path)];
      return { reveals };
    })
}));
