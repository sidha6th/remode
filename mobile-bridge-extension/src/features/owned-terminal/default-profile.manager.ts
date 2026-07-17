import * as vscode from 'vscode';
import { BaseService } from '../../common/core';
import { APP, CONFIG_KEYS, PLATFORMS } from '../../common/constants';
import { ConfigService } from '../../common/services';
import { OWNED_TERMINAL, VSCODE_TERMINAL } from './constants/owned-terminal.constants';

export class DefaultProfileManager extends BaseService {
  constructor(
    private readonly context: vscode.ExtensionContext,
    private readonly config: ConfigService
  ) {
    super();
  }

  activate(): void {
    this.reconcile();
    this.track(
      vscode.workspace.onDidChangeConfiguration((event) => {
        if (event.affectsConfiguration(this.settingKey())) {
          this.reconcile();
        }
      })
    );
  }

  private reconcile(): void {
    const update = this.config.ownTerminals ? this.claim() : this.release();
    update.catch((error) => this.logger.error(`Default profile update failed: ${this.reason(error)}`));
  }

  private async claim(): Promise<void> {
    const settings = vscode.workspace.getConfiguration();
    const current = settings.get<string>(this.profileKey());
    if (current === OWNED_TERMINAL.TITLE) {
      return;
    }
    if (this.context.globalState.get(OWNED_TERMINAL.SAVED_STATE_KEY) === undefined) {
      await this.context.globalState.update(OWNED_TERMINAL.SAVED_STATE_KEY, current ?? null);
    }
    await settings.update(this.profileKey(), OWNED_TERMINAL.TITLE, vscode.ConfigurationTarget.Global);
    this.logger.info(`Owned terminals enabled: default profile set to ${OWNED_TERMINAL.TITLE}`);
  }

  private async release(): Promise<void> {
    const saved = this.context.globalState.get<string | null>(OWNED_TERMINAL.SAVED_STATE_KEY);
    if (saved === undefined) {
      return;
    }
    await vscode.workspace
      .getConfiguration()
      .update(this.profileKey(), saved ?? undefined, vscode.ConfigurationTarget.Global);
    await this.context.globalState.update(OWNED_TERMINAL.SAVED_STATE_KEY, undefined);
    this.logger.info('Owned terminals disabled: default profile restored');
  }

  private profileKey(): string {
    return `${VSCODE_TERMINAL.DEFAULT_PROFILE_PREFIX}.${this.platform()}`;
  }

  private settingKey(): string {
    return `${APP.CONFIG_SECTION}.${CONFIG_KEYS.OWN_TERMINALS}`;
  }

  private platform(): string {
    switch (process.platform) {
      case PLATFORMS.WINDOWS:
        return VSCODE_TERMINAL.PLATFORM.WINDOWS;
      case PLATFORMS.MAC:
        return VSCODE_TERMINAL.PLATFORM.MAC;
      default:
        return VSCODE_TERMINAL.PLATFORM.LINUX;
    }
  }

  private reason(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
