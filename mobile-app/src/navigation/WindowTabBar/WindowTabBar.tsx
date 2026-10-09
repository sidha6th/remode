import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { styles } from './WindowTabBar.styles';
import { BottomNavBar } from '../../common/components/BottomNavBar/BottomNavBar';
import { WINDOW_TAB_ITEMS } from '../window-tabs.constants';

export function WindowTabBar({ state, navigation }: BottomTabBarProps) {
  const activeKey = state.routes[state.index].name;
  return (
    <SafeAreaView edges={['bottom']} style={styles.safe}>
      <BottomNavBar
        items={WINDOW_TAB_ITEMS}
        activeKey={activeKey}
        onSelect={(key) => navigation.navigate(key)}
      />
    </SafeAreaView>
  );
}
