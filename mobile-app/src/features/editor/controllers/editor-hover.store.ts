import { createStore } from '../../../common/controllers';

export interface EditorHoverState {
  contents: string | null;
  show(contents: string): void;
  clear(): void;
}

export const useEditorHover = createStore<EditorHoverState>((set) => ({
  contents: null,

  show: (contents) => set({ contents }),

  clear: () => set({ contents: null })
}));
