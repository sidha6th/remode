import * as vscode from 'vscode';
import { APP } from '../constants';

type LogLevel = 'INFO' | 'WARN' | 'ERROR';

export class LoggerService implements vscode.Disposable {
  private static _instance: LoggerService | undefined;
  private readonly channel: vscode.OutputChannel;

  private constructor() {
    this.channel = vscode.window.createOutputChannel(APP.OUTPUT_CHANNEL);
  }

  static get instance(): LoggerService {
    if (!this._instance) {
      this._instance = new LoggerService();
    }
    return this._instance;
  }

  info(message: string): void {
    this.write('INFO', message);
  }

  warn(message: string): void {
    this.write('WARN', message);
  }

  error(message: string): void {
    this.write('ERROR', message);
  }

  private write(level: LogLevel, message: string): void {
    this.channel.appendLine(`${new Date().toISOString()} [${level}] ${message}`);
  }

  dispose(): void {
    this.channel.dispose();
    LoggerService._instance = undefined;
  }
}
