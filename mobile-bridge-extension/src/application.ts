import * as vscode from 'vscode';
import { BaseDisposable } from './common/core';
import { APP, CONFIG_KEYS, SERVER_ERROR_ACTIONS, VSCODE_COMMANDS } from './common/constants';
import { ConfigService, LoggerService } from './common/services';
import { ConnectionServer, MessageRouter } from './features/connection';
import { TerminalController, TerminalService } from './features/terminal';
import { FileSystemController, FileSystemService } from './features/filesystem';
import { GitController, GitService } from './features/git';
import { EditorController, EditorService } from './features/editor';
import { SearchController, SearchService } from './features/search';
import { PresenceService } from './features/presence';
import { ResourceController } from './features/resource';
import { HubController, HubCoordinator, HubRelay, MemberRegistry } from './features/hub';
import {
  DefaultProfileManager,
  OwnedTerminalFocusManager,
  OwnedTerminalPresenter,
  OwnedTerminalProvider,
  OWNED_TERMINAL
} from './features/owned-terminal';
import { ForwardingService } from './features/forwarding';
import { SidebarViewProvider, SIDEBAR } from './ui/sidebar';

export class Application extends BaseDisposable {
  private readonly logger = LoggerService.instance;
  private readonly config = new ConfigService();
  private readonly router = new MessageRouter();
  private readonly server: ConnectionServer;
  private readonly forwarding: ForwardingService;
  private readonly presence: PresenceService;
  private readonly registry: MemberRegistry;
  private readonly terminals: TerminalService;
  private readonly profiles: DefaultProfileManager;
  private readonly coordinator: HubCoordinator;

  constructor(private readonly context: vscode.ExtensionContext) {
    super();
    this.track(this.logger);
    this.server = this.track(new ConnectionServer(this.router, this.config));
    this.forwarding = this.track(new ForwardingService());
    this.presence = this.track(new PresenceService(context.globalStorageUri));
    this.registry = this.track(new MemberRegistry());
    this.terminals = this.track(new TerminalService());
    this.profiles = this.track(new DefaultProfileManager(context, this.config));
    this.server.onError((reason) => this.reportServerFailure(reason));
    this.registerFeatures();
    this.presence.register();
    this.profiles.activate();
    this.coordinator = this.track(
      new HubCoordinator(
        this.server,
        this.registry,
        this.presence,
        context.globalStorageUri,
        this.config,
        this.router
      )
    );
    this.coordinator.onError((reason) => void vscode.window.showErrorMessage(`${APP.NAME}: ${reason}`));
    const relay = this.track(new HubRelay(this.registry, this.presence, this.server));
    this.router.useRelay(relay);
    this.server.onDisconnect((clientId) => this.onClientGone(relay, clientId));
    this.track(vscode.workspace.onDidChangeConfiguration((event) => this.onConfigChanged(event)));
  }

  start(): void {
    this.coordinator.start();
  }

  private onClientGone(relay: HubRelay, clientId: string): void {
    const window = this.registry.windowFor(clientId);
    if (window) {
      relay.releaseWindow(window);
    }
  }

  private onConfigChanged(event: vscode.ConfigurationChangeEvent): void {
    if (event.affectsConfiguration(this.key(CONFIG_KEYS.ENABLED))) {
      this.coordinator.reconcile();
    } else if (
      event.affectsConfiguration(this.key(CONFIG_KEYS.PORT)) ||
      event.affectsConfiguration(this.key(CONFIG_KEYS.HOST))
    ) {
      this.coordinator.restart();
    }
  }

  private key(name: string): string {
    return `${APP.CONFIG_SECTION}.${name}`;
  }

  stop(): void {
    this.coordinator.stop();
    this.logger.info('Server stopped');
  }

  private reportServerFailure(reason: string): void {
    const { host, port } = this.config.connection;
    void vscode.window
      .showErrorMessage(
        `${APP.NAME}: server could not start on ${host}:${port} — ${reason}`,
        SERVER_ERROR_ACTIONS.RETRY,
        SERVER_ERROR_ACTIONS.SETTINGS
      )
      .then((choice) => this.onFailureChoice(choice));
  }

  private onFailureChoice(choice: string | undefined): void {
    if (choice === SERVER_ERROR_ACTIONS.RETRY) {
      this.server.start();
    } else if (choice === SERVER_ERROR_ACTIONS.SETTINGS) {
      void vscode.commands.executeCommand(VSCODE_COMMANDS.OPEN_SETTINGS, APP.CONFIG_SECTION);
    }
  }

  registerUi(): vscode.Disposable {
    const provider = new SidebarViewProvider(
      this.context.extensionUri,
      this.config,
      this.server,
      this.coordinator,
      this.forwarding
    );
    return vscode.window.registerWebviewViewProvider(SIDEBAR.VIEW_ID, provider, {
      webviewOptions: { retainContextWhenHidden: true }
    });
  }

  private registerFeatures(): void {
    const terminal = this.track(
      new TerminalController(this.server, this.terminals, this.config, this.presence, new OwnedTerminalPresenter())
    );
    const filesystem = this.track(
      new FileSystemController(this.server, new FileSystemService(), this.presence)
    );
    const git = this.track(new GitController(this.server, new GitService(), this.presence));
    const editor = this.track(new EditorController(this.server, new EditorService(), this.presence));
    const search = this.track(new SearchController(this.server, new SearchService()));
    const resource = this.track(
      new ResourceController(this.server, this.terminals, this.presence)
    );
    const hub = this.track(new HubController(this.server, this.registry));

    this.track(
      vscode.window.registerTerminalProfileProvider(
        OWNED_TERMINAL.PROFILE_ID,
        new OwnedTerminalProvider(this.terminals, this.config)
      )
    );

    this.track(new OwnedTerminalFocusManager());

    for (const controller of [terminal, filesystem, git, editor, search, resource, hub]) {
      this.router.register(controller);
    }

    editor.initialize();

    void git.initialize().catch((error) => {
      const reason = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Git initialize failed: ${reason}`);
    });
  }
}
