import * as vscode from 'vscode';
import { APP, CONFIG_KEYS, DEFAULT_CONNECTION } from '../constants';
import { ConnectionConfig } from '../types';

export class ConfigService {
  private get root(): vscode.WorkspaceConfiguration {
    return vscode.workspace.getConfiguration(APP.CONFIG_SECTION);
  }

  get connection(): ConnectionConfig {
    return {
      host: this.root.get<string>(CONFIG_KEYS.HOST, DEFAULT_CONNECTION.HOST),
      port: this.root.get<number>(CONFIG_KEYS.PORT, DEFAULT_CONNECTION.PORT)
    };
  }

  get shell(): string {
    return this.root.get<string>(CONFIG_KEYS.SHELL, '').trim();
  }

  get ownTerminals(): boolean {
    return this.root.get<boolean>(CONFIG_KEYS.OWN_TERMINALS, true);
  }

  get enabled(): boolean {
    return this.root.get<boolean>(CONFIG_KEYS.ENABLED, true);
  }
}
