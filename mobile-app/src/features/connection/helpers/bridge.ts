import { BridgeCommand } from '../types/bridge.types';

export function serializeCommand(command: BridgeCommand): string {
  return JSON.stringify(command);
}
