import React from 'react';
import { Pressable, View, Text } from 'react-native';
import { styles } from './TerminalCard.styles';
import { TerminalSummary } from '../../../../../common/types';

export interface TerminalCardProps {
  terminal: TerminalSummary;
  onPress(): void;
}

export function TerminalCard({ terminal, onPress }: TerminalCardProps) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.row}>
        <Text style={styles.name} numberOfLines={1}>
          {terminal.name}
        </Text>
        <Text style={styles.type}>{terminal.type}</Text>
      </View>
      <Text style={styles.meta} numberOfLines={1}>
        {terminal.path}
      </Text>
    </Pressable>
  );
}
