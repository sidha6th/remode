import * as vscode from 'vscode';
import { Application } from './application';
import { COMMANDS } from './common/constants';

let application: Application | undefined;

export function activate(context: vscode.ExtensionContext): void {
  application = new Application(context);
  application.start();

  context.subscriptions.push(
    { dispose: () => application?.dispose() },
    application.registerUi(),
    vscode.commands.registerCommand(COMMANDS.START, () => application?.start()),
    vscode.commands.registerCommand(COMMANDS.STOP, () => application?.stop())
  );
}

export function deactivate(): void {
  application?.dispose();
  application = undefined;
}
