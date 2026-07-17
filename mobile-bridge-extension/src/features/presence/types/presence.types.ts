export interface WindowPresence {
  id: string;
  name: string;
  workspacePath: string | null;
  pid: number;
  openedAt: number;
}

export type PresenceListener = (windows: WindowPresence[]) => void;
