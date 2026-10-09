import { useCallback, useEffect, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useConnection } from '../../../connection/context/connection.context';
import { requestFileTree, requestFileWatch } from '../../../connection/helpers/files-events';
import { openInEditor } from '../../../editor/helpers/open-in-editor';
import { dirKey, useFilesStore } from '../../controllers/files.store';
import { useFilesExpand } from '../../controllers/files-expand.store';
import { FileFlatRow, toFileRows } from '../../helpers/files-rows';
import { FilesStackParamList, FILE_ROUTES } from '../../../../navigation/routes';

type FilesNav = NativeStackNavigationProp<FilesStackParamList, typeof FILE_ROUTES.LIST>;

export function useFiles(sessionId: string, root: string | null) {
  const { send } = useConnection();
  const navigation = useNavigation<FilesNav>();
  const dirs = useFilesStore((state) => state.dirs);
  const expanded = useFilesExpand((state) => state.expanded);
  const toggleExpand = useFilesExpand((state) => state.toggle);

  useEffect(() => {
    if (!root) {
      return;
    }
    requestFileWatch(send, sessionId);
    requestFileTree(send, sessionId, root);
  }, [root, sessionId, send]);

  const isCollapsed = useCallback((key: string) => !expanded[key], [expanded]);

  const rows = useMemo(
    () => (root ? toFileRows(sessionId, dirs, root, isCollapsed) : []),
    [root, sessionId, dirs, isCollapsed]
  );

  const onToggle = useCallback(
    (node: FileFlatRow['node']) => {
      const key = dirKey(sessionId, node.path);
      const wasExpanded = expanded[key];
      toggleExpand(key);
      if (!wasExpanded && !dirs.has(key)) {
        requestFileTree(send, sessionId, node.path);
      }
    },
    [expanded, dirs, send, sessionId, toggleExpand]
  );

  const onOpen = useCallback(
    (node: FileFlatRow['node']) => {
      openInEditor(send, sessionId, node.path);
      navigation.navigate(FILE_ROUTES.EDITOR);
    },
    [send, sessionId, navigation]
  );

  return { root, rows, onToggle, onOpen };
}
