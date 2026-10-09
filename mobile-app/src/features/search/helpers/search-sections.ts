import { PATH_SEP } from '../../../common/constants/protocol.constants';
import { SearchMatch, SearchResultsPayload } from '../../../common/types';

export interface SearchSection {
  key: string;
  path: string;
  count: number;
  collapsed: boolean;
  data: SearchMatch[];
}

export function sectionKey(window: string, path: string): string {
  return `${window}${PATH_SEP}${path}`;
}

export function buildSearchSections(
  results: SearchResultsPayload | undefined,
  window: string,
  isCollapsed: (key: string) => boolean
): SearchSection[] {
  if (!results) {
    return [];
  }
  return results.files.map((file) => {
    const key = sectionKey(window, file.path);
    const collapsed = isCollapsed(key);
    return { key, path: file.path, count: file.matches.length, collapsed, data: collapsed ? [] : file.matches };
  });
}
