import { createStore } from '../../../common/controllers';
import { EditorSignaturePayload } from '../../../common/types';

export interface EditorSignatureState {
  signature: EditorSignaturePayload | null;
  show(signature: EditorSignaturePayload): void;
  clear(): void;
}

export const useEditorSignature = createStore<EditorSignatureState>((set) => ({
  signature: null,

  show: (signature) => set({ signature }),

  clear: () => set({ signature: null })
}));
