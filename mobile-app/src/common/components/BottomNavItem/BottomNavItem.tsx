import React from 'react';
import { Pressable, Text } from 'react-native';
import { styles } from './BottomNavItem.styles';

export interface BottomNavItemProps {
  label: string;
  active?: boolean;
  onPress(): void;
}

export function BottomNavItem({ label, active = false, onPress }: BottomNavItemProps) {
  return (
    <Pressable style={styles.item} onPress={onPress} hitSlop={8}>
      <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}
