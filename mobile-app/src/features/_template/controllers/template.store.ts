import { createPersistedStore } from '../../../common/controllers';
import { TemplateItemData } from '../types/template.types';

interface TemplateState {
  items: TemplateItemData[];
  add(item: TemplateItemData): void;
  clear(): void;
}

export const useTemplateStore = createPersistedStore<TemplateState>(
  (set) => ({
    items: [],
    add: (item) => set((state) => ({ items: [...state.items, item] })),
    clear: () => set({ items: [] })
  }),
  { name: 'template' }
);
