import { HUB_ROLES } from '../constants/hub.constants';

export type HubRole = (typeof HUB_ROLES)[keyof typeof HUB_ROLES];

export interface HubMarker {
  port: number;
  hostWindowId: string;
  pid: number;
}

export interface MemberRegistration {
  windowId: string;
  name: string;
  workspacePath: string | null;
}

export interface PendingRelay {
  clientId: string;
  window: string;
  channel: string;
}
