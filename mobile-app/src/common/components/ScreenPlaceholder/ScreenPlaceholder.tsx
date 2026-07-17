import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './ScreenPlaceholder.styles';

export interface ScreenPlaceholderProps {
  title?: string;
  subtitle?: string;
}

export function ScreenPlaceholder({
  title = 'Mobile Bridge',
  subtitle = 'Scaffold ready'
}: ScreenPlaceholderProps) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </SafeAreaView>
  );
}
