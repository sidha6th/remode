import { useCallback, useEffect, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SourceControlStackParamList, SOURCE_CONTROL_ROUTES } from '../../../../navigation/routes';
import { useConnection } from '../../../connection/context/connection.context';
import { useGitTreeStore } from '../../controllers/git-tree.store';
import { useGitViewStore } from '../../controllers/git-view.store';
import { useScmCollapse } from '../../controllers/scm-collapse.store';
import { useSelectedFile } from '../../controllers/selected-file.store';
import { GitSectionId } from '../../constants/git-changes.constants';
import { requestStage, requestStageAll, requestTree } from '../../helpers/git-commands';
import { toScmSections } from '../../helpers/scm-sections';

type Navigation = NativeStackNavigationProp<SourceControlStackParamList, typeof SOURCE_CONTROL_ROUTES.LIST>;

export function useGitChanges(sessionId: string) {
  const { send } = useConnection();
  const navigation = useNavigation<Navigation>();
  const tree = useGitTreeStore((state) => state.trees.get(sessionId));
  const error = useGitTreeStore((state) => state.errors.get(sessionId));
  const clearError = useGitTreeStore((state) => state.clearError);
  const mode = useGitViewStore((state) => state.mode);
  const toggleMode = useGitViewStore((state) => state.toggleMode);
  const collapsed = useScmCollapse((state) => state.collapsed);
  const toggle = useScmCollapse((state) => state.toggle);
  const selected = useSelectedFile((state) => state.selected[sessionId]);

  const refresh = useCallback(() => requestTree(send, sessionId), [send, sessionId]);

  useEffect(() => {
    refresh();
    return navigation.addListener('focus', refresh);
  }, [refresh, navigation]);

  const retry = useCallback(() => {
    clearError(sessionId);
    refresh();
  }, [clearError, sessionId, refresh]);

  const setStaged = useCallback(
    (root: string, path: string, staged: boolean) => requestStage(send, sessionId, root, path, staged),
    [send, sessionId]
  );

  const setAllStaged = useCallback(
    (root: string, section: GitSectionId) => requestStageAll(send, sessionId, root, section),
    [send, sessionId]
  );

  const openDiff = useCallback(
    (root: string, path: string, staged: boolean) => {
      useSelectedFile.getState().select(sessionId, root, path);
      navigation.navigate(SOURCE_CONTROL_ROUTES.DIFF, { root, path, staged });
    },
    [navigation, sessionId]
  );

  const isCollapsed = useCallback((key: string) => collapsed[key] === true, [collapsed]);
  const sections = useMemo(
    () => toScmSections(tree, sessionId, mode, isCollapsed),
    [tree, sessionId, mode, isCollapsed]
  );
  const repos = tree?.available ? tree.repositories : [];

  return {
    hasTree: tree !== undefined,
    available: tree?.available ?? false,
    branch: repos.length === 1 ? repos[0].branch : undefined,
    error,
    retry,
    mode,
    toggleMode,
    toggle,
    sections,
    selected,
    setStaged,
    setAllStaged,
    openDiff
  };
}
