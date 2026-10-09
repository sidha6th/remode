import { createStore } from '../../../common/controllers';
import { editorKey } from './editor-content.store';

export interface EditorSessionState {
  active: Record<string, string | null>;
  dirty: Record<string, boolean>;
  drafts: Record<string, string>;
  setActive(window: string, path: string | null): void;
  setDirty(window: string, path: string, dirty: boolean): void;
  setDraft(window: string, path: string, text: string): void;
  clearFile(window: string, path: string): void;
}

export const useEditorSession = createStore<EditorSessionState>((set) => ({
  active: {},
  dirty: {},
  drafts: {},

  setActive: (window, path) => set((state) => ({ active: { ...state.active, [window]: path } })),

  setDirty: (window, path, dirty) =>
    set((state) => ({ dirty: { ...state.dirty, [editorKey(window, path)]: dirty } })),

  setDraft: (window, path, text) =>
    set((state) => ({ drafts: { ...state.drafts, [editorKey(window, path)]: text } })),

  clearFile: (window, path) =>
    set((state) => {
      const key = editorKey(window, path);
      const dirty = { ...state.dirty };
      const drafts = { ...state.drafts };
      delete dirty[key];
      delete drafts[key];
      return { dirty, drafts };
    })
}));
