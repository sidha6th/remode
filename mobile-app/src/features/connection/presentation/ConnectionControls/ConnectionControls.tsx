import React from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import { styles, dotStyleFor, placeholderColor } from './ConnectionControls.styles';
import { useConnectionControls } from './useConnectionControls';

export function ConnectionControls() {
  const controls = useConnectionControls();

  return (
    <View style={styles.bar}>
      <View style={styles.row}>
        <View style={[styles.dot, dotStyleFor(controls.status)]} />
        <TextInput
          style={styles.url}
          value={controls.url}
          onChangeText={controls.onChangeUrl}
          placeholder="ws://127.0.0.1:4599"
          placeholderTextColor={placeholderColor}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
        />
        <Pressable onPress={controls.onPrimary} style={styles.action}>
          <Text style={styles.actionLabel}>{controls.primaryLabel}</Text>
        </Pressable>
      </View>
      {controls.info.length > 0 ? (
        <View style={styles.row}>
          <Text style={styles.info} numberOfLines={1}>
            {controls.info}
          </Text>
          {controls.showRetry ? (
            <Pressable onPress={controls.onRetry} hitSlop={8}>
              <Text style={styles.retry}>Retry now</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
      {controls.error ? (
        <Text style={styles.error} numberOfLines={1}>
          {controls.error}
        </Text>
      ) : null}
    </View>
  );
}
