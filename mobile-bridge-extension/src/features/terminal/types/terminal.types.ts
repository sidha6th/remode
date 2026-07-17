export interface TerminalSessionOptions {
  shell: string;
  cwd: string;
  cols: number;
  rows: number;
  name: string;
}

export interface TerminalSummary {
  id: string;
  name: string;
  path: string;
  type: string;
}

export interface TerminalInfo {
  id: string;
  name: string;
  shell: string;
  cwd: string;
  pid: number;
}

export interface CreateTerminalPayload {
  shell?: string;
  cwd?: string;
  cols?: number;
  rows?: number;
  name?: string;
}

export interface TerminalInputPayload {
  sessionId: string;
  data: string;
}

export interface TerminalKillPayload {
  sessionId: string;
}

export interface TerminalSize {
  cols: number;
  rows: number;
}

export interface TerminalResizePayload {
  sessionId: string;
  cols: number;
  rows: number;
}

export interface TerminalAttachPayload {
  sessionId: string;
  cols?: number;
  rows?: number;
  lines?: number;
}

export type TerminalDataListener = (sessionId: string, data: string) => void;

export type TerminalExitListener = (sessionId: string, code: number) => void;

export type TerminalCreatedListener = (info: TerminalInfo) => void;

export type TerminalCreateStatus = 'success' | 'failed';

export interface TerminalCreatedPayload {
  status: TerminalCreateStatus;
  terminal?: TerminalSummary;
  error?: string;
  retryable?: boolean;
}

export interface ITerminalPresenter {
  present(session: TerminalSessionHandle): void;
}

export interface TerminalSessionHandle {
  readonly id: string;
  readonly wasKilled: boolean;
  snapshot(lines?: number): Promise<string>;
  onData(listener: (data: string) => void): void;
  onExit(listener: (exitCode: number) => void): void;
  write(data: string): void;
  resize(size: TerminalSize): void;
  kill(): void;
  readonly info: TerminalInfo;
}

export interface TerminalGonePayload {
  sessionId: string;
  code: number | null;
}
