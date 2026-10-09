import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SourceControlStackParamList, SOURCE_CONTROL_ROUTES } from './routes';
import { DiffViewScreen, SourceControlScreen } from '../features/source-control';

const Stack = createNativeStackNavigator<SourceControlStackParamList>();

export function SourceControlNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={SOURCE_CONTROL_ROUTES.LIST} component={SourceControlScreen} />
      <Stack.Screen name={SOURCE_CONTROL_ROUTES.DIFF} component={DiffViewScreen} />
    </Stack.Navigator>
  );
}
