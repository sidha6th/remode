import React from 'react';
import { Pressable, View, Text } from 'react-native';
import { styles } from './SessionCard.styles';
import { WindowPresence } from '../../../../../common/types';

export interface SessionCardProps {
  session: WindowPresence;
  onPress(): void;
}

export function SessionCard({ session, onPress }: SessionCardProps) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.row}>
        <View style={[styles.dot, styles.dotOpen]} />
        <Text style={styles.name} numberOfLines={1}>
          {session.name}
        </Text>
        <Text style={styles.status}>open</Text>
      </View>
      <Text style={styles.path} numberOfLines={1}>
        {session.workspacePath ?? 'no folder'}
      </Text>
    </Pressable>
  );
}
