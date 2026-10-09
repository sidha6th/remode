import React from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { styles } from './HoverSheet.styles';
import { IconButton } from '../../../../../common/components/IconButton/IconButton';
import { EDITOR_ICONS, EDITOR_TEXT } from '../../../constants/editor.constants';

export interface HoverSheetProps {
  contents: string | null;
  onDismiss: () => void;
}

export function HoverSheet({ contents, onDismiss }: HoverSheetProps) {
  return (
    <Modal
      visible={contents !== null}
      transparent
      animationType="slide"
      onRequestClose={onDismiss}
    >
      <Pressable style={styles.backdrop} onPress={onDismiss}>
        <Pressable style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>{EDITOR_TEXT.hoverTitle}</Text>
            <IconButton name={EDITOR_ICONS.CLOSE_SHEET} label={EDITOR_TEXT.closeSheet} onPress={onDismiss} />
          </View>
          <ScrollView contentContainerStyle={styles.body}>
            <Text style={styles.text}>{contents || EDITOR_TEXT.noHover}</Text>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
