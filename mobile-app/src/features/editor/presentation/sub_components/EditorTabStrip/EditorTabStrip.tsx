import React from 'react';
import { ScrollView } from 'react-native';
import { styles } from './EditorTabStrip.styles';
import { EditorTab } from '../EditorTab/EditorTab';
import { EditorSummary } from '../../../../../common/types';

export interface EditorTabStripProps {
  tabs: EditorSummary[];
  active: string | null;
  onSelect: (path: string) => void;
  onClose: (path: string) => void;
}

export function EditorTabStrip({ tabs, active, onSelect, onClose }: EditorTabStripProps) {
  return (
    <ScrollView
      style={styles.strip}
      contentContainerStyle={styles.content}
      horizontal
      showsHorizontalScrollIndicator={false}
    >
      {tabs.map((tab) => (
        <EditorTab
          key={tab.path}
          path={tab.path}
          name={tab.name}
          active={tab.path === active}
          dirty={tab.dirty}
          onSelect={onSelect}
          onClose={onClose}
        />
      ))}
    </ScrollView>
  );
}
