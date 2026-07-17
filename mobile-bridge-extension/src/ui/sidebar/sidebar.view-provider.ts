import * as vscode from 'vscode';
import { APP, CONFIG_KEYS, CONNECTION_HOSTS } from '../../common/constants';
import { lanAddress } from '../../common/utils';
import { ConfigService } from '../../common/services';
import { ConnectionServer } from '../../features/connection';
import { HubCoordinator } from '../../features/hub';
import { ForwardingService } from '../../features/forwarding';
import { buildSidebarHtml } from './sidebar.html';
import { SIDEBAR } from './sidebar.constants';
import { HostboundMessage, SERVER_ROLES, ServerRole, SidebarState, UI_MESSAGES, WebviewboundMessage } from '../protocol';

export class SidebarViewProvider implements vscode.WebviewViewProvider {
  private view: vscode.WebviewView | undefined;

  constructor(
    private readonly extensionUri: vscode.Uri,
    private readonly config: ConfigService,
    private readonly server: ConnectionServer,
    private readonly coordinator: HubCoordinator,
    private readonly forwarding: ForwardingService
  ) {
    this.coordinator.onRoleChanged(() => void this.push());
    this.server.onError(() => void this.push());
  }

  resolveWebviewView(view: vscode.WebviewView): void {
    this.view = view;
    view.webview.options = {
      enableScripts: true,
      localResourceRoots: [vscode.Uri.joinPath(this.extensionUri, SIDEBAR.WEBVIEW_DIR)]
    };
    view.webview.html = buildSidebarHtml(view.webview, this.extensionUri);
    view.webview.onDidReceiveMessage((message: HostboundMessage) => this.onMessage(message));
  }

  private async onMessage(message: HostboundMessage): Promise<void> {
    switch (message.type) {
      case UI_MESSAGES.READY:
        break;
      case UI_MESSAGES.TOGGLE_SERVER:
        await this.toggleServer();
        break;
      case UI_MESSAGES.APPLY_PORT:
        await this.applyPort(message.port);
        break;
      case UI_MESSAGES.SET_HOST:
        await this.setHost(message.open);
        break;
      case UI_MESSAGES.OPEN_LINK:
        await vscode.env.openExternal(vscode.Uri.parse(message.url));
        break;
      case UI_MESSAGES.COPY:
        await vscode.env.clipboard.writeText(message.text);
        void vscode.window.showInformationMessage('Copied to clipboard');
        break;
    }
    await this.push();
  }

  private async toggleServer(): Promise<void> {
    await vscode.workspace
      .getConfiguration(APP.CONFIG_SECTION)
      .update(CONFIG_KEYS.ENABLED, !this.config.enabled, vscode.ConfigurationTarget.Global);
  }

  private async applyPort(port: number): Promise<void> {
    if (!Number.isInteger(port) || port < SIDEBAR.MIN_PORT || port > SIDEBAR.MAX_PORT) {
      void vscode.window.showErrorMessage(`Invalid port: ${port}`);
      return;
    }
    await vscode.workspace
      .getConfiguration(APP.CONFIG_SECTION)
      .update(CONFIG_KEYS.PORT, port, vscode.ConfigurationTarget.Global);
    if (this.server.running) {
      this.server.restart(port);
    }
  }

  private async setHost(open: boolean): Promise<void> {
    const host = open ? CONNECTION_HOSTS.OPEN : CONNECTION_HOSTS.LOCAL;
    await vscode.workspace
      .getConfiguration(APP.CONFIG_SECTION)
      .update(CONFIG_KEYS.HOST, host, vscode.ConfigurationTarget.Global);
  }

  private async push(): Promise<void> {
    if (!this.view) {
      return;
    }
    const message: WebviewboundMessage = { type: UI_MESSAGES.STATE, state: await this.buildState() };
    void this.view.webview.postMessage(message);
  }

  private async buildState(): Promise<SidebarState> {
    return {
      server: {
        role: this.role(),
        running: this.server.running,
        host: this.server.host,
        port: this.server.running ? this.server.port : this.config.connection.port,
        open: this.server.host === CONNECTION_HOSTS.OPEN,
        lanAddress: lanAddress(),
        error: this.server.lastError,
        hubName: this.coordinator.hubName
      },
      options: await this.forwarding.options()
    };
  }

  private role(): ServerRole {
    if (this.server.lastError) {
      return SERVER_ROLES.ERROR;
    }
    if (!this.config.enabled) {
      return SERVER_ROLES.STOPPED;
    }
    if (this.coordinator.role === SERVER_ROLES.HUB && this.server.running) {
      return SERVER_ROLES.HUB;
    }
    return this.coordinator.role === SERVER_ROLES.MEMBER ? SERVER_ROLES.MEMBER : SERVER_ROLES.STOPPED;
  }
}
