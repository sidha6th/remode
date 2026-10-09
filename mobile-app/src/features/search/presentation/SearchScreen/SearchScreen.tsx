import React from 'react';
import { SectionList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './SearchScreen.styles';
import { useSearch } from './useSearch';
import { SearchBar } from '../sub_components/SearchBar/SearchBar';
import { SearchToggles } from '../sub_components/SearchToggles/SearchToggles';
import { SearchFileRow } from '../sub_components/SearchFileRow/SearchFileRow';
import { SearchMatchRow } from '../sub_components/SearchMatchRow/SearchMatchRow';
import { useWindow } from '../../../../common/context/window.context';
import { TREE_LIST } from '../../../../common/constants/tree.constants';
import { SEARCH_TEXT } from '../../constants/search.constants';
import { SearchMatch } from '../../../../common/types';

export function SearchScreen() {
  const { sessionId } = useWindow();
  const view = useSearch(sessionId);
  const { results, searching } = view;
  const files = results ? `${results.fileCount} ${results.fileCount === 1 ? SEARCH_TEXT.fileOne : SEARCH_TEXT.fileMany}` : '';
  const noun = results && results.total === 1 ? SEARCH_TEXT.summaryOne : SEARCH_TEXT.summaryMany;
  const summary = results && results.total > 0 ? `${results.total} ${noun} ${files}` : null;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <SearchBar value={view.query} onChange={view.setQuery} onSubmit={view.submit} />
        <SearchToggles toggles={view.toggles} onToggle={view.toggleOption} />
      </View>
      {searching ? <Text style={styles.notice}>{SEARCH_TEXT.searching}</Text> : null}
      {!searching && results?.error ? <Text style={styles.error}>{results.error}</Text> : null}
      {!searching && summary ? <Text style={styles.summary}>{summary}</Text> : null}
      {!searching && results && results.total === 0 && !results.error ? (
        <Text style={styles.notice}>{SEARCH_TEXT.empty}</Text>
      ) : null}
      {!searching && !results ? <Text style={styles.notice}>{SEARCH_TEXT.prompt}</Text> : null}
      <SectionList
        sections={view.sections}
        keyExtractor={(item: SearchMatch, index) => `${item.line}:${item.text.length}:${index}`}
        renderSectionHeader={({ section }) => (
          <SearchFileRow
            path={section.path}
            count={section.count}
            collapsed={section.collapsed}
            sectionKey={section.key}
            onToggle={view.toggleCollapse}
          />
        )}
        renderItem={({ item, section }) => (
          <SearchMatchRow match={item} path={section.path} onOpen={view.onOpenMatch} />
        )}
        stickySectionHeadersEnabled={false}
        initialNumToRender={TREE_LIST.INITIAL_ROWS}
        maxToRenderPerBatch={TREE_LIST.BATCH_ROWS}
        windowSize={TREE_LIST.WINDOW_SIZE}
      />
      {!searching && results?.capped ? <Text style={styles.notice}>{SEARCH_TEXT.cappedNote}</Text> : null}
    </SafeAreaView>
  );
}
