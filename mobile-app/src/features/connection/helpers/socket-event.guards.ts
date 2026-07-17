import { TERMINAL_STATUS } from '../../../common/constants/protocol.constants';
import { TerminalCreateStatus, TerminalSummary, WindowPresence } from '../../../common/types';

export type Json = Record<string, unknown>;

export function isRecord(value: unknown): value is Json {
  return typeof value === 'object' && value !== null;
}

export function text(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

export function isWindowPresence(value: unknown): value is WindowPresence {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    (typeof value.workspacePath === 'string' || value.workspacePath === null) &&
    typeof value.pid === 'number' &&
    typeof value.openedAt === 'number'
  );
}

export function isTerminalSummary(value: unknown): value is TerminalSummary {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.path === 'string' &&
    typeof value.type === 'string'
  );
}

export function listOf<T>(value: unknown, isItem: (item: unknown) => item is T): T[] {
  return Array.isArray(value) ? value.filter(isItem) : [];
}

export function createStatus(value: unknown): TerminalCreateStatus | null {
  if (value === TERMINAL_STATUS.SUCCESS) {
    return TERMINAL_STATUS.SUCCESS;
  }
  return value === TERMINAL_STATUS.FAILED ? TERMINAL_STATUS.FAILED : null;
}
