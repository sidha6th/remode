import * as vscode from 'vscode';
import { BaseDisposable } from '../../common/core';
import { OwnedTerminalPty } from './owned-terminal.pty';

export class OwnedTerminalFocusManager extends BaseDisposable {
  constructor() {
    super();
    this.track(vscode.window.onDidChangeActiveTerminal((terminal) => this.onActive(terminal)));
  }

  private onActive(terminal: vscode.Terminal | undefined): void {
    if (!terminal) {
      return;
    }
    const options = terminal.creationOptions;
    if ('pty' in options && options.pty instanceof OwnedTerminalPty) {
      options.pty.restorePanelSize();
    }
  }
}
