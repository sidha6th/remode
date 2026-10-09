import { createStore } from '../../../common/controllers';
import { EditorCompletionsPayload } from '../../../common/types';

export interface EditorCompletionsState {
  result: EditorCompletionsPayload | null;
  setResult(result: EditorCompletionsPayload): void;
}

export const useEditorCompletions = createStore<EditorCompletionsState>((set) => ({
  result: null,

  setResult: (result) => set({ result })
}));
