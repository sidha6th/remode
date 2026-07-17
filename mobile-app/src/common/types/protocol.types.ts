import { TERMINAL_STATUS } from '../constants/protocol.constants';

export interface WindowPresence {
  id: string;
  name: string;
  workspacePath: string | null;
  pid: number;
  openedAt: number;
}

export interface TerminalSummary {
  id: string;
  name: string;
  path: string;
  type: string;
}

export type TerminalCreateStatus = (typeof TERMINAL_STATUS)[keyof typeof TERMINAL_STATUS];

export interface Identified {
  id: string;
}

export interface ResourceState<T extends Identified> {
  data: Map<string, T[]>;
  itemsFor(url: string): T[] | undefined;
  setFor(url: string, items: T[]): void;
  upsertIn(url: string, item: T): void;
  removeFrom(url: string, itemId: string): void;
  drop(url: string): void;
}
