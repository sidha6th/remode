import { Alert } from 'react-native';
import { EDITOR_TEXT } from '../constants/editor.constants';

export function confirmUnsaved(name: string, onSave: () => void, onDiscard: () => void): void {
  Alert.alert(
    EDITOR_TEXT.unsavedTitle,
    `${EDITOR_TEXT.unsavedPrefix}${name}?`,
    [
      { text: EDITOR_TEXT.saveAction, onPress: onSave },
      { text: EDITOR_TEXT.discardAction, style: 'destructive', onPress: onDiscard },
      { text: EDITOR_TEXT.cancelAction, style: 'cancel' }
    ],
    { cancelable: true }
  );
}

export function confirmLeaveUnsaved(onLeave: () => void): void {
  Alert.alert(
    EDITOR_TEXT.unsavedTitle,
    `${EDITOR_TEXT.unsavedPrefix}your open files?`,
    [
      { text: EDITOR_TEXT.discardAction, style: 'destructive', onPress: onLeave },
      { text: EDITOR_TEXT.cancelAction, style: 'cancel' }
    ],
    { cancelable: true }
  );
}
