import React from 'react';
import { Text, View } from 'react-native';
import { styles } from './TemplateItem.styles';

export interface TemplateItemProps {
  label: string;
  muted?: boolean;
}

export function TemplateItem({ label, muted = false }: TemplateItemProps) {
  return (
    <View style={styles.container}>
      <Text style={muted ? styles.labelMuted : styles.label}>{label}</Text>
    </View>
  );
}
