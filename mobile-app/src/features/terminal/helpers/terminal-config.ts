import { theme } from '../../../common/theme';
import { TerminalHtmlConfig } from '../types/terminal.types';

export const terminalHtmlConfig: TerminalHtmlConfig = {
  background: theme.terminal.background,
  foreground: theme.terminal.foreground,
  cursor: theme.terminal.cursor,
  selection: theme.terminal.selection,
  fontFamily: theme.font.mono,
  fontSize: theme.font.monoSize
};
