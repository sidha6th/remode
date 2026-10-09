import React from 'react';
import { View, Text, SectionList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './SourceControlScreen.styles';
import { useGitChanges } from './useGitChanges';
import { ChangeRow } from '../sub_components/ChangeRow/ChangeRow';
import { GitErrorBanner } from '../sub_components/GitErrorBanner/GitErrorBanner';
import { RepoHeader } from '../sub_components/RepoHeader/RepoHeader';
import { SectionHeader } from '../sub_components/SectionHeader/SectionHeader';
import { ViewModeButton } from '../sub_components/ViewModeButton/ViewModeButton';
import { useWindow } from '../../../../common/context/window.context';
import { TREE_LIST } from '../../../../common/constants/tree.constants';
import { GIT_CHANGES_TEXT, GIT_VIEW_MODES } from '../../constants/git-changes.constants';
import { GitFlatRow } from '../../helpers/git-rows';
import { SCM_SECTION_KINDS } from '../../helpers/scm-sections';

export function SourceControlScreen() {
  const { sessionId } = useWindow();
  const view = useGitChanges(sessionId);
  const showPath = view.mode === GIT_VIEW_MODES.LIST;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>
          {GIT_CHANGES_TEXT.title}
        </Text>
        {view.branch ? (
          <Text style={styles.branch} numberOfLines={1}>
            {view.branch}
          </Text>
        ) : null}
        <ViewModeButton mode={view.mode} onToggle={view.toggleMode} />
      </View>
      {view.error ? <GitErrorBanner message={view.error} onRetry={view.retry} /> : null}
      <SectionList
        sections={view.sections}
        keyExtractor={(item: GitFlatRow) => item.key}
        contentContainerStyle={styles.list}
        renderItem={({ item, section }) => (
          <ChangeRow
            row={item}
            root={section.root}
            staged={section.staged}
            showPath={showPath}
            selected={!item.isBranch && section.root === view.selected?.root && item.node.path === view.selected?.path}
            onPress={view.openDiff}
            onToggle={view.toggle}
            onStage={view.setStaged}
          />
        )}
        renderSectionHeader={({ section }) =>
          section.kind === SCM_SECTION_KINDS.REPO ? (
            <RepoHeader
              name={section.repoName}
              description={section.repoDescription}
              branch={section.branch}
              kind={section.repoKind}
              sectionKey={section.key}
              collapsed={section.collapsed}
              onToggle={view.toggle}
            />
          ) : (
            <SectionHeader
              title={section.title}
              count={section.count}
              collapsed={section.collapsed}
              sectionKey={section.key}
              root={section.root}
              staged={section.staged}
              groupId={section.groupId!}
              depth={section.depth}
              onToggle={view.toggle}
              onStageAll={view.setAllStaged}
            />
          )
        }
        stickySectionHeadersEnabled={false}
        maintainVisibleContentPosition={TREE_LIST.MAINTAIN_POSITION}
        initialNumToRender={TREE_LIST.INITIAL_ROWS}
        maxToRenderPerBatch={TREE_LIST.BATCH_ROWS}
        windowSize={TREE_LIST.WINDOW_SIZE}
        ListEmptyComponent={
          view.hasTree && !view.available ? (
            <Text style={styles.empty}>{GIT_CHANGES_TEXT.unavailable}</Text>
          ) : null
        }
      />
    </SafeAreaView>
  );
}
