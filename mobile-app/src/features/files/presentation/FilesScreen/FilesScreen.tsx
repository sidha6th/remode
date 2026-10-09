import React from 'react';
import { FlatList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './FilesScreen.styles';
import { useFiles } from './useFiles';
import { FileRow } from '../sub_components/FileRow/FileRow';
import { useWindow } from '../../../../common/context/window.context';
import { TREE_LIST } from '../../../../common/constants/tree.constants';
import { FILES_TEXT } from '../../constants/files.constants';
import { FileFlatRow } from '../../helpers/files-rows';

export function FilesScreen() {
  const { sessionId, workspacePath } = useWindow();
  const view = useFiles(sessionId, workspacePath);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>
          {FILES_TEXT.title}
        </Text>
      </View>
      <FlatList
        data={view.rows}
        keyExtractor={(item: FileFlatRow) => item.key}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <FileRow row={item} onToggle={view.onToggle} onOpen={view.onOpen} />
        )}
        maintainVisibleContentPosition={TREE_LIST.MAINTAIN_POSITION}
        initialNumToRender={TREE_LIST.INITIAL_ROWS}
        maxToRenderPerBatch={TREE_LIST.BATCH_ROWS}
        windowSize={TREE_LIST.WINDOW_SIZE}
        ListEmptyComponent={
          <Text style={styles.empty}>{view.root ? FILES_TEXT.empty : FILES_TEXT.noFolder}</Text>
        }
      />
    </SafeAreaView>
  );
}
