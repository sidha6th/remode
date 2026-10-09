import { createStore } from '../../../common/controllers';
import { EditorTokensPayload } from '../../../common/types';
import { editorKey } from './editor-content.store';

export interface EditorTokensState {
  tokens: Map<string, EditorTokensPayload>;
  setTokens(window: string, tokens: EditorTokensPayload): void;
}

export const useEditorTokens = createStore<EditorTokensState>((set) => ({
  tokens: new Map<string, EditorTokensPayload>(),

  setTokens: (window, tokens) =>
    set((state) => ({
      tokens: new Map(state.tokens).set(editorKey(window, tokens.path), tokens)
    }))
}));
