import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList, ROUTES } from './routes';
import { SessionsScreen, SessionTerminalsScreen } from '../features/sessions';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={ROUTES.SESSIONS} component={SessionsScreen} />
      <Stack.Screen name={ROUTES.SESSION_TERMINALS} component={SessionTerminalsScreen} />
    </Stack.Navigator>
  );
}
