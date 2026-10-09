import { Alert } from 'react-native';
import { GIT_ACTIONS } from '../../../common/constants/protocol.constants';
import { GitContentPayload } from '../../../common/types';
import { requestGitHunk } from '../../connection/helpers/git-events';
import { BridgeCommand } from '../../connection/types/bridge.types';
import { DIFF_HUNK_MSG, DIFF_REVERT_CONFIRM } from '../constants/diff.constants';
import { HunkMessage, spliceHunk } from './hunk-content';

type Send = (command: BridgeCommand) => void;

export function applyHunk(send: Send, window: string, content: GitContentPayload, message: HunkMessage): void {
  if (message.type === DIFF_HUNK_MSG.STAGE) {
    requestGitHunk(send, window, content.root, GIT_ACTIONS.STAGE_HUNK, content.path, spliceHunk(message.type, content, message));
    return;
  }
  Alert.alert(DIFF_REVERT_CONFIRM.title, DIFF_REVERT_CONFIRM.message, [
    { text: DIFF_REVERT_CONFIRM.cancel, style: 'cancel' },
    {
      text: DIFF_REVERT_CONFIRM.confirm,
      style: 'destructive',
      onPress: () =>
        requestGitHunk(
          send,
          window,
          content.root,
          GIT_ACTIONS.REVERT_HUNK,
          content.path,
          spliceHunk(message.type, content, message)
        )
    }
  ]);
}
