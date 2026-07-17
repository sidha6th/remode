import { Alert } from 'react-native';
import { CREATE_PROMPT } from '../constants/socket.constants';

export function promptCreateFailed(error: string | null, retryable: boolean, onRetry: () => void): void {
  const body = error ?? CREATE_PROMPT.FALLBACK;
  if (!retryable) {
    Alert.alert(CREATE_PROMPT.TITLE, `${body}\n\n${CREATE_PROMPT.PERMANENT}`, [{ text: CREATE_PROMPT.DISMISS }]);
    return;
  }
  Alert.alert(CREATE_PROMPT.TITLE, body, [
    { text: CREATE_PROMPT.CANCEL, style: 'cancel' },
    { text: CREATE_PROMPT.RETRY, onPress: onRetry }
  ]);
}
