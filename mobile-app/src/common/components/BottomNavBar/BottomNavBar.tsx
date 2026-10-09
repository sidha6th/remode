import React from 'react';
import { View } from 'react-native';
import { styles } from './BottomNavBar.styles';
import { BottomNavItem } from '../BottomNavItem/BottomNavItem';

export interface NavItem {
  key: string;
  label: string;
}

export interface BottomNavBarProps {
  items: readonly NavItem[];
  activeKey: string;
  onSelect(key: string): void;
}

export function BottomNavBar({ items, activeKey, onSelect }: BottomNavBarProps) {
  return (
    <View style={styles.bar}>
      {items.map((item) => (
        <BottomNavItem
          key={item.key}
          label={item.label}
          active={item.key === activeKey}
          onPress={() => onSelect(item.key)}
        />
      ))}
    </View>
  );
}
