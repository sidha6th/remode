import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';
import { BaseService } from '../../common/core';
import { ConfigService } from '../../common/services';
import { isProcessAlive } from '../../common/utils';
import { CONNECTION_HOSTS } from '../../common/constants';
import { ConnectionServer, MessageRouter } from '../connection';
import { PresenceService } from '../presence';
import { MemberRegistry } from './member-registry';
import { HubClient } from './hub-client';
import { HUB, HUB_ROLES } from './constants/hub.constants';
import { HubMarker, HubRole, MemberRegistration } from './types/hub.types';

export class HubCoordinator extends BaseService {
  private currentRole: HubRole = HUB_ROLES.UNKNOWN;
  private member: HubClient | undefined;
  private watcher: fs.FSWatcher | undefined;
  private readonly markerPath: string;
  private readonly roleListeners = new Set<() => void>();
  private readonly errorListeners = new Set<(reason: string) => void>();

  constructor(
    private readonly server: ConnectionServer,
    private readonly registry: MemberRegistry,
    private readonly presence: PresenceService,
    globalStorageUri: vscode.Uri,
    private readonly config: ConfigService,
    private readonly router: MessageRouter
  ) {
    super();
    this.markerPath = path.join(globalStorageUri.fsPath, HUB.MARKER_FILE);
    this.server.onListening = () => this.becomeHub();
    this.server.onBindConflict = () => this.becomeMember();
    this.server.onDisconnect((clientId) => this.registry.removeByClient(clientId));
  }

  get role(): HubRole {
    return this.currentRole;
  }

  get hubName(): string | undefined {
    const marker = this.readMarker();
    if (!marker) {
      return undefined;
    }
    return this.presence.list().find((window) => window.id === marker.hostWindowId)?.name;
  }

  onRoleChanged(listener: () => void): void {
    this.roleListeners.add(listener);
  }

  onError(listener: (reason: string) => void): void {
    this.errorListeners.add(listener);
  }

  private setRole(role: HubRole): void {
    if (this.currentRole === role) {
      return;
    }
    this.currentRole = role;
    for (const listener of this.roleListeners) {
      listener();
    }
  }

  start(): void {
    if (!this.config.enabled) {
      return;
    }
    this.startWatch();
    this.server.start();
  }

  reconcile(): void {
    if (this.config.enabled) {
      this.start();
    } else {
      this.stop();
    }
  }

  restart(): void {
    this.stop();
    this.start();
  }

  stop(): void {
    const wasHub = this.currentRole === HUB_ROLES.HUB;
    this.clearMember();
    this.server.stop();
    if (wasHub) {
      this.removeMarker();
    }
    this.setRole(HUB_ROLES.UNKNOWN);
  }

  private clearMember(): void {
    if (!this.member) {
      return;
    }
    this.server.detachRelay(this.member);
    this.member.close();
    this.member = undefined;
  }

  private becomeHub(): void {
    this.clearMember();
    const discoverable = this.writeMarker();
    this.logger.info('Elected hub');
    this.setRole(HUB_ROLES.HUB);
    if (!discoverable) {
      for (const listener of this.errorListeners) {
        listener(HUB.UNREACHABLE_REASON);
      }
    }
  }

  private becomeMember(): void {
    this.logger.info('Running as member');
    this.setRole(HUB_ROLES.MEMBER);
    this.tryJoin();
  }

  private tryJoin(): void {
    if (this.member || this.currentRole !== HUB_ROLES.MEMBER || !this.config.enabled) {
      return;
    }
    const marker = this.readMarker();
    if (!marker || !isProcessAlive(marker.pid)) {
      return;
    }
    const member = new HubClient(
      `ws://${CONNECTION_HOSTS.LOCAL}:${marker.port}`,
      this.registration(),
      () => this.onMemberClosed(),
      (raw, client) => void this.router.route(raw, client)
    );
    this.member = member;
    this.server.attachRelay(member);
    member.connect();
  }

  private onMemberClosed(): void {
    this.clearMember();
    if (this.currentRole === HUB_ROLES.MEMBER && this.config.enabled) {
      this.server.start();
    }
  }

  private startWatch(): void {
    if (this.watcher) {
      return;
    }
    const dir = path.dirname(this.markerPath);
    fs.mkdirSync(dir, { recursive: true });
    this.watcher = fs.watch(dir, (_event, file) => {
      if (file === HUB.MARKER_FILE && this.role === HUB_ROLES.MEMBER) {
        this.tryJoin();
      }
    });
  }

  private registration(): MemberRegistration {
    const identity = this.presence.identity;
    return { windowId: identity.id, name: identity.name, workspacePath: identity.workspacePath };
  }

  private writeMarker(): boolean {
    const marker: HubMarker = {
      port: this.config.connection.port,
      hostWindowId: this.presence.selfId,
      pid: process.pid
    };
    try {
      fs.writeFileSync(this.markerPath, JSON.stringify(marker));
      return true;
    } catch (error) {
      this.logger.error(`Hub marker write failed — other windows cannot connect: ${String(error)}`);
      return false;
    }
  }

  private readMarker(): HubMarker | undefined {
    try {
      return JSON.parse(fs.readFileSync(this.markerPath, 'utf8')) as HubMarker;
    } catch {
      return undefined;
    }
  }

  private removeMarker(): void {
    try {
      fs.unlinkSync(this.markerPath);
    } catch {
      void 0;
    }
  }

  dispose(): void {
    this.watcher?.close();
    this.clearMember();
    if (this.role === HUB_ROLES.HUB) {
      this.removeMarker();
    }
    super.dispose();
  }
}
