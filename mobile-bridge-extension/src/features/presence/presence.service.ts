import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';
import { BaseService } from '../../common/core';
import { ERRNO } from '../../common/constants';
import { generateId } from '../../common/utils';
import { PRESENCE } from './constants/presence.constants';
import { PresenceListener, WindowPresence } from './types/presence.types';

export class PresenceService extends BaseService {
  private readonly registryDir: string;
  private readonly selfPath: string;
  private readonly self: WindowPresence;
  private watcher: fs.FSWatcher | undefined;
  private readonly changeListeners = new Set<PresenceListener>();
  private lastSignature = '';

  constructor(globalStorageUri: vscode.Uri) {
    super();
    this.registryDir = path.join(globalStorageUri.fsPath, PRESENCE.DIR);
    const id = generateId('win');
    this.selfPath = path.join(this.registryDir, `${id}${PRESENCE.FILE_SUFFIX}`);
    const folder = vscode.workspace.workspaceFolders?.[0];
    this.self = {
      id,
      name: folder?.name ?? PRESENCE.FALLBACK_NAME,
      workspacePath: folder?.uri.fsPath ?? null,
      pid: process.pid,
      openedAt: Date.now()
    };
  }

  register(): void {
    fs.mkdirSync(this.registryDir, { recursive: true });
    this.writeSelf();
    this.lastSignature = JSON.stringify(this.list());
    this.startWatch();
    this.logger.info(`Window registered: ${this.self.id} (${this.self.name})`);
  }

  get selfId(): string {
    return this.self.id;
  }

  get identity(): WindowPresence {
    return { ...this.self };
  }

  onChanged(listener: PresenceListener): void {
    this.changeListeners.add(listener);
  }

  refresh(): void {
    const windows = this.list();
    const signature = JSON.stringify(windows);
    if (signature === this.lastSignature) {
      return;
    }
    this.lastSignature = signature;
    for (const listener of this.changeListeners) {
      listener(windows);
    }
  }

  list(): WindowPresence[] {
    if (!fs.existsSync(this.registryDir)) {
      return [];
    }
    return fs
      .readdirSync(this.registryDir)
      .filter((file) => file.endsWith(PRESENCE.FILE_SUFFIX))
      .map((file) => this.read(path.join(this.registryDir, file)))
      .filter((entry): entry is WindowPresence => entry !== undefined && this.keepAlive(entry))
      .sort((a, b) => a.openedAt - b.openedAt);
  }

  private writeSelf(): void {
    fs.writeFileSync(this.selfPath, JSON.stringify(this.self));
  }

  private startWatch(): void {
    if (this.watcher) {
      return;
    }
    this.watcher = fs.watch(this.registryDir, { persistent: false }, () => this.refresh());
  }

  private read(filePath: string): WindowPresence | undefined {
    try {
      return JSON.parse(fs.readFileSync(filePath, 'utf8')) as WindowPresence;
    } catch {
      return undefined;
    }
  }

  private keepAlive(entry: WindowPresence): boolean {
    if (this.isAlive(entry.pid)) {
      return true;
    }
    this.remove(path.join(this.registryDir, `${entry.id}${PRESENCE.FILE_SUFFIX}`));
    return false;
  }

  private isAlive(pid: number): boolean {
    try {
      process.kill(pid, 0);
      return true;
    } catch (error) {
      return (error as NodeJS.ErrnoException).code === ERRNO.PERMISSION;
    }
  }

  private remove(filePath: string): void {
    try {
      fs.unlinkSync(filePath);
    } catch {
      void 0;
    }
  }

  deregister(): void {
    this.watcher?.close();
    this.watcher = undefined;
    this.remove(this.selfPath);
  }

  dispose(): void {
    this.deregister();
    super.dispose();
  }
}
