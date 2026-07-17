import * as vscode from 'vscode';
import { TerminalSessionHandle, TerminalSize } from '../terminal';

export class OwnedTerminalPty implements vscode.Pseudoterminal {
  private readonly writeEmitter = new vscode.EventEmitter<string>();
  private readonly closeEmitter = new vscode.EventEmitter<number | void>();
  private panelSize: TerminalSize | undefined;

  readonly onDidWrite = this.writeEmitter.event;
  readonly onDidClose = this.closeEmitter.event;

  constructor(private readonly session: TerminalSessionHandle) {}

  open(): void {
    const pending: string[] = [];
    let live = false;
    this.session.onData((data) => (live ? this.writeEmitter.fire(data) : pending.push(data)));
    this.session.onExit((code) => this.closeEmitter.fire(this.session.wasKilled ? undefined : code));
    void this.session.snapshot().then((screen) => {
      if (screen) {
        this.writeEmitter.fire(screen);
      }
      for (const data of pending) {
        this.writeEmitter.fire(data);
      }
      pending.length = 0;
      live = true;
    });
  }

  close(): void {
    this.session.kill();
  }

  handleInput(data: string): void {
    this.restorePanelSize();
    this.session.write(data);
  }

  setDimensions(dimensions: vscode.TerminalDimensions): void {
    this.panelSize = { cols: dimensions.columns, rows: dimensions.rows };
    this.session.resize(this.panelSize);
  }

  restorePanelSize(): void {
    if (this.panelSize) {
      this.session.resize(this.panelSize);
    }
  }
}
