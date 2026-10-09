import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TerminalStackParamList, TERMINAL_ROUTES } from './routes';
import { TerminalListScreen } from '../features/sessions';
import { TerminalViewScreen } from '../features/connection';

const Stack = createNativeStackNavigator<TerminalStackParamList>();

export function TerminalNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={TERMINAL_ROUTES.LIST} component={TerminalListScreen} />
      <Stack.Screen name={TERMINAL_ROUTES.VIEW} component={TerminalViewScreen} />
    </Stack.Navigator>
  );
}
