import { BRIDGE_COMMANDS } from '../../../common/constants/protocol.constants';
import { RequestPayload } from '../../../common/types';

export type BridgeCommand =
  | { type: typeof BRIDGE_COMMANDS.CONNECT; url: string }
  | { type: typeof BRIDGE_COMMANDS.DISCONNECT }
  | {
      type: typeof BRIDGE_COMMANDS.REQUEST;
      channel: string;
      action: string;
      window?: string;
      payload?: RequestPayload;
    }
  | { type: typeof BRIDGE_COMMANDS.CREATE; name?: string; window?: string }
  | { type: typeof BRIDGE_COMMANDS.SWITCH; sessionId: string; window: string }
  | { type: typeof BRIDGE_COMMANDS.KILL; sessionId: string }
  | { type: typeof BRIDGE_COMMANDS.INPUT; data: string }
  | { type: typeof BRIDGE_COMMANDS.LIST }
  | { type: typeof BRIDGE_COMMANDS.CTRL }
  | { type: typeof BRIDGE_COMMANDS.FIT }
  | { type: typeof BRIDGE_COMMANDS.DETACH };
