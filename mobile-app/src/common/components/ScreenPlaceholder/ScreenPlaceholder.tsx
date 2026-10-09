import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView, Edge } from 'react-native-safe-area-context';
import { styles } from './ScreenPlaceholder.styles';

export interface ScreenPlaceholderProps {
  title?: string;
  subtitle?: string;
  edges?: readonly Edge[];
}

export function ScreenPlaceholder({
  title = 'Mobile Bridge',
  subtitle = 'Scaffold ready',
  edges = ['top', 'bottom']
}: ScreenPlaceholderProps) {
  return (
    <SafeAreaView style={styles.container} edges={edges}>
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </SafeAreaView>
  );
}
