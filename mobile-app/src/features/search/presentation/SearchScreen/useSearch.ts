import { useCallback, useMemo, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useConnection } from '../../../connection/context/connection.context';
import { useWindow } from '../../../../common/context/window.context';
import { useSearchStore } from '../../controllers/search.store';
import { useSearchCollapse } from '../../controllers/search-collapse.store';
import { SearchToggle, SEARCH_TOGGLES } from '../../constants/search.constants';
import { requestSearch } from '../../helpers/search-events';
import { buildSearchSections } from '../../helpers/search-sections';
import { openInEditor } from '../../../editor/helpers/open-in-editor';
import { useEditorHighlights } from '../../../editor/controllers/editor-highlights.store';
import { fileHighlights } from '../../helpers/file-highlights';
import { absoluteWorkspacePath } from '../../helpers/absolute-path';
import {
  WindowTabParamList,
  WINDOW_TAB_ROUTES,
  FILE_ROUTES
} from '../../../../navigation/routes';

type SearchNav = BottomTabNavigationProp<WindowTabParamList, typeof WINDOW_TAB_ROUTES.SEARCH>;

type Toggles = Record<SearchToggle, boolean>;

const NO_TOGGLES: Toggles = {
  [SEARCH_TOGGLES.CASE]: false,
  [SEARCH_TOGGLES.WORD]: false,
  [SEARCH_TOGGLES.REGEX]: false
};

export function useSearch(sessionId: string) {
  const { send } = useConnection();
  const { workspacePath } = useWindow();
  const navigation = useNavigation<SearchNav>();
  const [query, setQuery] = useState('');
  const [toggles, setToggles] = useState<Toggles>(NO_TOGGLES);
  const results = useSearchStore((state) => state.results.get(sessionId));
  const searching = useSearchStore((state) => state.searching.get(sessionId) ?? false);
  const collapsed = useSearchCollapse((state) => state.collapsed);
  const toggleCollapse = useSearchCollapse((state) => state.toggle);

  const isCollapsed = useCallback((key: string) => collapsed[key] === true, [collapsed]);
  const sections = useMemo(
    () => buildSearchSections(results, sessionId, isCollapsed),
    [results, sessionId, isCollapsed]
  );

  const submit = useCallback(() => {
    if (query.trim() === '') {
      return;
    }
    useEditorHighlights.getState().clearAll();
    requestSearch(send, sessionId, {
      query,
      caseSensitive: toggles.case,
      wholeWord: toggles.word,
      regex: toggles.regex
    });
  }, [send, sessionId, query, toggles]);

  const toggleOption = useCallback(
    (key: SearchToggle) => setToggles((current) => ({ ...current, [key]: !current[key] })),
    []
  );

  const onOpenMatch = useCallback(
    (path: string, line: number, from?: number, to?: number) => {
      const file = results?.files.find((result) => result.path === path);
      openInEditor(send, sessionId, absoluteWorkspacePath(workspacePath, path), { line, from, to }, fileHighlights(file));
      navigation.navigate(WINDOW_TAB_ROUTES.FILES, { screen: FILE_ROUTES.EDITOR, initial: false });
    },
    [send, sessionId, workspacePath, results, navigation]
  );

  return {
    query,
    setQuery,
    toggles,
    toggleOption,
    submit,
    searching,
    results,
    sections,
    toggleCollapse,
    onOpenMatch
  };
}
