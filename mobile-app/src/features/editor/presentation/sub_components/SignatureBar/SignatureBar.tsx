import React from 'react';
import { Text, View } from 'react-native';
import { styles } from './SignatureBar.styles';
import { EditorSignaturePayload } from '../../../../../common/types';

export interface SignatureBarProps {
  signature: EditorSignaturePayload | null;
}

export function SignatureBar({ signature }: SignatureBarProps) {
  if (!signature) {
    return null;
  }
  return (
    <View style={styles.bar} pointerEvents="none">
      <Text style={styles.label} numberOfLines={2}>
        {signature.label}
      </Text>
      {signature.activeParameter ? (
        <Text style={styles.active} numberOfLines={1}>
          {signature.activeParameter}
        </Text>
      ) : null}
    </View>
  );
}
