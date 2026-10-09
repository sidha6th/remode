import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { WindowTabParamList, WINDOW_TAB_ROUTES } from './routes';
import { WindowTabBar } from './WindowTabBar/WindowTabBar';
import { TerminalNavigator } from './TerminalNavigator';
import { SourceControlNavigator } from './SourceControlNavigator';
import { FilesNavigator } from './FilesNavigator';
import { SearchScreen } from '../features/search';

const Tab = createBottomTabNavigator<WindowTabParamList>();

export function WindowTabsNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <WindowTabBar {...props} />}
    >
      <Tab.Screen name={WINDOW_TAB_ROUTES.TERMINAL} component={TerminalNavigator} />
      <Tab.Screen name={WINDOW_TAB_ROUTES.SOURCE_CONTROL} component={SourceControlNavigator} />
      <Tab.Screen name={WINDOW_TAB_ROUTES.FILES} component={FilesNavigator} />
      <Tab.Screen name={WINDOW_TAB_ROUTES.SEARCH} component={SearchScreen} />
    </Tab.Navigator>
  );
}
