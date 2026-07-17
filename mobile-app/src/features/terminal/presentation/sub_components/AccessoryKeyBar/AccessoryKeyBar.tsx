import React from 'react';
import { ScrollView } from 'react-native';
import { styles } from './AccessoryKeyBar.styles';
import { KeyBarButton } from '../KeyBarButton/KeyBarButton';
import { KEY_BAR, KEY_KINDS, KeyBarKey } from '../../../constants/terminal.constants';

export interface AccessoryKeyBarProps {
  onKey: (sequence: string) => void;
  onCtrl: () => void;
  ctrlArmed?: boolean;
  keys?: KeyBarKey[];
}

export function AccessoryKeyBar({ onKey, onCtrl, ctrlArmed = false, keys = KEY_BAR }: AccessoryKeyBarProps) {
  const handlePress = (key: KeyBarKey) => (key.kind === KEY_KINDS.CTRL ? onCtrl() : onKey(key.value));

  return (
    <ScrollView
      horizontal
      keyboardShouldPersistTaps="always"
      showsHorizontalScrollIndicator={false}
      style={styles.bar}
      contentContainerStyle={styles.content}
    >
      {keys.map((key) => (
        <KeyBarButton
          key={key.id}
          label={key.label}
          active={key.kind === KEY_KINDS.CTRL && ctrlArmed}
          onPress={() => handlePress(key)}
        />
      ))}
    </ScrollView>
  );
}
