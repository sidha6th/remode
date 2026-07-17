import * as vscode from 'vscode';
import { ConfigService } from '../../common/services';
import { TerminalService } from '../terminal';
import { DEFAULT_TERMINAL } from '../terminal/constants/terminal.constants';
import { OwnedTerminalPty } from './owned-terminal.pty';
import { OWNED_TERMINAL } from './constants/owned-terminal.constants';

export class OwnedTerminalProvider implements vscode.TerminalProfileProvider {
  constructor(
    private readonly terminals: TerminalService,
    private readonly config: ConfigService
  ) {}

  provideTerminalProfile(): vscode.ProviderResult<vscode.TerminalProfile> {
    const session = this.terminals.create({
      shell: this.config.shell || DEFAULT_TERMINAL.SHELL,
      cwd: this.cwd(),
      cols: DEFAULT_TERMINAL.COLS,
      rows: DEFAULT_TERMINAL.ROWS,
      name: OWNED_TERMINAL.TITLE
    });
    return new vscode.TerminalProfile({ name: OWNED_TERMINAL.TITLE, pty: new OwnedTerminalPty(session) });
  }

  private cwd(): string {
    return vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ?? process.cwd();
  }
}
