import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { styles } from './SearchToggles.styles';
import {
  SearchToggle,
  SEARCH_TOGGLES,
  SEARCH_TOGGLE_GLYPHS,
  SEARCH_TOGGLE_LABELS
} from '../../../constants/search.constants';

export interface SearchTogglesProps {
  toggles: Record<SearchToggle, boolean>;
  onToggle(key: SearchToggle): void;
}

const ORDER: SearchToggle[] = [SEARCH_TOGGLES.CASE, SEARCH_TOGGLES.WORD, SEARCH_TOGGLES.REGEX];

export function SearchToggles({ toggles, onToggle }: SearchTogglesProps) {
  return (
    <View style={styles.row}>
      {ORDER.map((key) => (
        <Pressable
          key={key}
          style={[styles.toggle, toggles[key] ? styles.active : null]}
          onPress={() => onToggle(key)}
          accessibilityRole="button"
          accessibilityState={{ selected: toggles[key] }}
          accessibilityLabel={SEARCH_TOGGLE_LABELS[key]}
        >
          <Text style={[styles.glyph, toggles[key] ? styles.glyphActive : null]}>{SEARCH_TOGGLE_GLYPHS[key]}</Text>
        </Pressable>
      ))}
    </View>
  );
}
