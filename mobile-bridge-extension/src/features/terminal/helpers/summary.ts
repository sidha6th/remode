import * as path from 'path';
import { TerminalInfo, TerminalSummary } from '../types/terminal.types';

export function toTerminalSummary(info: TerminalInfo): TerminalSummary {
  return { id: info.id, name: info.name, path: info.cwd, type: path.basename(info.shell) };
}
