import { TunnelOption } from '../features/forwarding/types/forwarding.types';

export const SERVER_ROLES = {
  HUB: 'hub',
  MEMBER: 'member',
  STOPPED: 'stopped',
  ERROR: 'error'
} as const;

export const UI_MESSAGES = {
  READY: 'ready',
  TOGGLE_SERVER: 'toggleServer',
  APPLY_PORT: 'applyPort',
  SET_HOST: 'setHost',
  OPEN_LINK: 'openLink',
  COPY: 'copy',
  STATE: 'state'
} as const;

export type ServerRole = (typeof SERVER_ROLES)[keyof typeof SERVER_ROLES];

export interface ServerState {
  role: ServerRole;
  running: boolean;
  host: string;
  port: number;
  open: boolean;
  lanAddress?: string;
  error?: string;
  hubName?: string;
}

export interface SidebarState {
  server: ServerState;
  options: TunnelOption[];
}

export type HostboundMessage =
  | { type: typeof UI_MESSAGES.READY }
  | { type: typeof UI_MESSAGES.TOGGLE_SERVER }
  | { type: typeof UI_MESSAGES.APPLY_PORT; port: number }
  | { type: typeof UI_MESSAGES.SET_HOST; open: boolean }
  | { type: typeof UI_MESSAGES.OPEN_LINK; url: string }
  | { type: typeof UI_MESSAGES.COPY; text: string };

export type WebviewboundMessage = { type: typeof UI_MESSAGES.STATE; state: SidebarState };
