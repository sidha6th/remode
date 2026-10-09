import React from 'react';
import { TextInput, View } from 'react-native';
import { styles } from './SearchBar.styles';
import { IconButton } from '../../../../../common/components/IconButton/IconButton';
import { theme } from '../../../../../common/theme';
import { SEARCH_ICONS, SEARCH_TEXT } from '../../../constants/search.constants';

export interface SearchBarProps {
  value: string;
  onChange(text: string): void;
  onSubmit(): void;
}

export function SearchBar({ value, onChange, onSubmit }: SearchBarProps) {
  return (
    <View style={styles.bar}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        placeholder={SEARCH_TEXT.placeholder}
        placeholderTextColor={theme.color.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        selectionColor={theme.color.accent}
      />
      {value ? (
        <IconButton
          name={SEARCH_ICONS.clear}
          label={SEARCH_TEXT.clear}
          size={theme.layout.iconSm}
          onPress={() => onChange('')}
        />
      ) : null}
    </View>
  );
}
