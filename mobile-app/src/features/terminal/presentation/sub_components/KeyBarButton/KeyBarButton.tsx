import React from 'react';
import { Pressable, Text } from 'react-native';
import { styles } from './KeyBarButton.styles';

export interface KeyBarButtonProps {
  label: string;
  onPress: () => void;
  active?: boolean;
}

export function KeyBarButton({ label, onPress, active = false }: KeyBarButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.button, active && styles.buttonActive, pressed && styles.pressed]}
    >
      <Text style={active ? styles.labelActive : styles.label}>{label}</Text>
    </Pressable>
  );
}
