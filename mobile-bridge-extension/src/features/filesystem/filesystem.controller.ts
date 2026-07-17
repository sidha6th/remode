import * as vscode from 'vscode';
import { BaseController } from '../../common/core';
import { CHANNELS } from '../../common/constants';
import { ActionHandler, IBroadcaster, IClientSession, InboundMessage } from '../../common/types';
import { FS_ACTIONS, FS_CHANGE_KINDS, FS_EVENTS } from './constants/filesystem.constants';
import { FileSystemService } from './filesystem.service';
import { ReadPayload, TreePayload } from './types/filesystem.types';

export class FileSystemController extends BaseController {
  readonly channel = CHANNELS.FILESYSTEM;
  private watcher: vscode.FileSystemWatcher | undefined;

  protected readonly actions: Record<string, ActionHandler> = {
    [FS_ACTIONS.TREE]: this.onTree,
    [FS_ACTIONS.READ]: this.onRead,
    [FS_ACTIONS.WATCH]: this.onWatch
  };

  constructor(broadcaster: IBroadcaster, private readonly service: FileSystemService) {
    super(broadcaster);
    this.track(service);
    this.trackFn(() => this.watcher?.dispose());
  }

  private async onTree(message: InboundMessage<TreePayload>, client: IClientSession): Promise<void> {
    const nodes = await this.service.tree(message.payload?.root);
    client.send(this.response(message, FS_EVENTS.TREE, nodes));
  }

  private async onRead(message: InboundMessage<ReadPayload>, client: IClientSession): Promise<void> {
    const payload = message.payload;
    if (!payload) {
      return;
    }
    const content = await this.service.read(payload.path);
    client.send(this.response(message, FS_EVENTS.CONTENT, { path: payload.path, content }));
  }

  private onWatch(message: InboundMessage, client: IClientSession): void {
    if (!this.watcher) {
      this.watcher = vscode.workspace.createFileSystemWatcher('**/*');
      this.watcher.onDidCreate((uri) => this.notify(uri, FS_CHANGE_KINDS.CREATED));
      this.watcher.onDidChange((uri) => this.notify(uri, FS_CHANGE_KINDS.CHANGED));
      this.watcher.onDidDelete((uri) => this.notify(uri, FS_CHANGE_KINDS.DELETED));
    }
    client.send(this.response(message, FS_EVENTS.WATCHING, { watching: true }));
  }

  private notify(uri: vscode.Uri, kind: string): void {
    this.emit(FS_EVENTS.CHANGED, { path: uri.fsPath, kind });
  }
}
