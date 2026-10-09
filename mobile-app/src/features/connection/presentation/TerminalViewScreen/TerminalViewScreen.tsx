import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { styles } from './TerminalViewScreen.styles';
import { useTerminalView } from './useTerminalView';
import { keyboardAvoidBehavior } from '../../../../platform/keyboard';
import { TERMINAL_VIEW_TEXT } from '../../constants/socket.constants';
import { AccessoryKeyBar } from '../../../terminal/presentation/sub_components/AccessoryKeyBar/AccessoryKeyBar';

export function TerminalViewScreen() {
  const view = useTerminalView();
  const navigation = useNavigation();
  const viewportRef = useRef<View>(null);

  const measure = () =>
    viewportRef.current?.measureInWindow((x, y, width, height) =>
      view.onViewportMeasured({ x, y, width, height })
    );

  useEffect(() => {
    const offFocus = navigation.addListener('focus', view.show);
    const offBlur = navigation.addListener('blur', view.hide);
    return () => {
      offFocus();
      offBlur();
      view.teardown();
    };
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView style={styles.avoider} behavior={keyboardAvoidBehavior}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
            <Text style={styles.back}>‹ Back</Text>
          </Pressable>
          <Text style={styles.title} numberOfLines={1}>
            {view.title}
          </Text>
          <View style={styles.spacer} />
        </View>
        {view.alive ? (
          <>
            <View ref={viewportRef} style={styles.viewport} onLayout={measure} />
            <AccessoryKeyBar onKey={view.onKey} onCtrl={view.onCtrl} ctrlArmed={view.ctrlArmed} />
          </>
        ) : (
          <View style={styles.exited}>
            <Text style={styles.exitedText}>{TERMINAL_VIEW_TEXT.exited}</Text>
            <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
              <Text style={styles.back}>{TERMINAL_VIEW_TEXT.back}</Text>
            </Pressable>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
