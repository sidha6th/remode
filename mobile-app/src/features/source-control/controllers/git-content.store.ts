import { createStore } from '../../../common/controllers';
import { GitContentPayload } from '../../../common/types';
import { PATH_SEP } from '../../../common/constants/protocol.constants';

export interface GitContentState {
  contents: Map<string, GitContentPayload>;
  setContent(window: string, content: GitContentPayload): void;
  drop(key: string): void;
}

export function contentKey(window: string, root: string, path: string, staged: boolean): string {
  return `${window}${PATH_SEP}${root}${PATH_SEP}${staged}${PATH_SEP}${path}`;
}

export const useGitContentStore = createStore<GitContentState>((set) => ({
  contents: new Map<string, GitContentPayload>(),

  setContent: (window, content) =>
    set((state) => ({
      contents: new Map(state.contents).set(contentKey(window, content.root, content.path, content.staged), content)
    })),

  drop: (key) =>
    set((state) => {
      const next = new Map(state.contents);
      next.delete(key);
      return { contents: next };
    })
}));
