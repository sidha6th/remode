import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { FilesStackParamList, FILE_ROUTES } from './routes';
import { FilesScreen } from '../features/files';
import { EditorScreen } from '../features/editor';

const Stack = createNativeStackNavigator<FilesStackParamList>();

export function FilesNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={FILE_ROUTES.LIST} component={FilesScreen} />
      <Stack.Screen name={FILE_ROUTES.EDITOR} component={EditorScreen} />
    </Stack.Navigator>
  );
}
