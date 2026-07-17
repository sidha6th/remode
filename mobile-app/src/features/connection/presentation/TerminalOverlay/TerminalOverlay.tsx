import React, { useRef } from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './TerminalOverlay.styles';
import { useTerminalOverlay } from './useTerminalOverlay';
import { AccessoryKeyBar } from '../../../terminal/presentation/sub_components/AccessoryKeyBar/AccessoryKeyBar';

export function TerminalOverlay() {
  const overlay = useTerminalOverlay();
  const viewportRef = useRef<View>(null);

  const measure = () =>
    viewportRef.current?.measureInWindow((x, y, width, height) =>
      overlay.onViewportMeasured({ x, y, width, height })
    );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={overlay.onBack} hitSlop={12}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title} numberOfLines={1}>
          {overlay.title}
        </Text>
        <View style={styles.spacer} />
      </View>
      <View ref={viewportRef} style={styles.viewport} onLayout={measure} />
      <AccessoryKeyBar onKey={overlay.onKey} onCtrl={overlay.onCtrl} ctrlArmed={overlay.ctrlArmed} />
    </SafeAreaView>
  );
}
