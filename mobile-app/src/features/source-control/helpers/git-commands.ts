import { BRIDGE_COMMANDS, CHANNELS, GIT_ACTIONS } from '../../../common/constants/protocol.constants';
import { BridgeCommand } from '../../connection/types/bridge.types';
import { GIT_SECTIONS, GitSectionId } from '../constants/git-changes.constants';

type Send = (command: BridgeCommand) => void;

const GROUP_ACTIONS: Record<GitSectionId, string> = {
  [GIT_SECTIONS.STAGED]: GIT_ACTIONS.UNSTAGE_ALL,
  [GIT_SECTIONS.WORKING]: GIT_ACTIONS.STAGE_ALL,
  [GIT_SECTIONS.MERGE]: GIT_ACTIONS.STAGE_ALL
};

export function requestTree(send: Send, window: string): void {
  send({ type: BRIDGE_COMMANDS.REQUEST, channel: CHANNELS.GIT, action: GIT_ACTIONS.TREE, window });
}

export function requestStage(send: Send, window: string, root: string, path: string, staged: boolean): void {
  send({
    type: BRIDGE_COMMANDS.REQUEST,
    channel: CHANNELS.GIT,
    action: staged ? GIT_ACTIONS.UNSTAGE : GIT_ACTIONS.STAGE,
    window,
    payload: { root, path }
  });
}

export function requestStageAll(send: Send, window: string, root: string, section: GitSectionId): void {
  send({
    type: BRIDGE_COMMANDS.REQUEST,
    channel: CHANNELS.GIT,
    action: GROUP_ACTIONS[section],
    window,
    payload: { root, group: section }
  });
}
