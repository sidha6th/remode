import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { RootNavigator, navigationRef } from './src/navigation';
import { ConnectionProvider } from './src/features/connection';

export default function App() {
  return (
    <SafeAreaProvider>
      <ConnectionProvider>
        <NavigationContainer ref={navigationRef}>
          <RootNavigator />
        </NavigationContainer>
      </ConnectionProvider>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
