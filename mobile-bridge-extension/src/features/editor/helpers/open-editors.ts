import { EditorSummary } from '../types/editor.types';

export interface RawTab {
  path: string;
  name: string;
  active: boolean;
}

export function dedupeEditors(tabs: RawTab[], dirty: Set<string>): EditorSummary[] {
  const byPath = new Map<string, EditorSummary>();
  for (const tab of tabs) {
    const existing = byPath.get(tab.path);
    if (existing) {
      existing.active = existing.active || tab.active;
    } else {
      byPath.set(tab.path, {
        path: tab.path,
        name: tab.name,
        active: tab.active,
        dirty: dirty.has(tab.path)
      });
    }
  }
  return [...byPath.values()];
}
