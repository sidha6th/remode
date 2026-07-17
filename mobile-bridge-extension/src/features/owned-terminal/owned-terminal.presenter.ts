import * as vscode from 'vscode';
import { ITerminalPresenter, TerminalSessionHandle } from '../terminal/types/terminal.types';
import { OwnedTerminalPty } from './owned-terminal.pty';

export class OwnedTerminalPresenter implements ITerminalPresenter {
  present(session: TerminalSessionHandle): void {
    vscode.window.createTerminal({ name: session.info.name, pty: new OwnedTerminalPty(session) });
  }
}
