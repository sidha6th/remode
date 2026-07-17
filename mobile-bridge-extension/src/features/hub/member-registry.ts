import { BaseService } from '../../common/core';
import { IClientSession } from '../../common/types';

export class MemberRegistry extends BaseService {
  private readonly byWindow = new Map<string, IClientSession>();
  private readonly byClient = new Map<string, string>();

  add(windowId: string, client: IClientSession): void {
    this.byWindow.set(windowId, client);
    this.byClient.set(client.id, windowId);
    this.logger.info(`Member registered: ${windowId}`);
  }

  removeByClient(clientId: string): void {
    const windowId = this.byClient.get(clientId);
    if (!windowId) {
      return;
    }
    this.byWindow.delete(windowId);
    this.byClient.delete(clientId);
    this.logger.info(`Member left: ${windowId}`);
  }

  get(windowId: string): IClientSession | undefined {
    return this.byWindow.get(windowId);
  }

  windowFor(clientId: string): string | undefined {
    return this.byClient.get(clientId);
  }

  has(windowId: string): boolean {
    return this.byWindow.has(windowId);
  }

  windows(): string[] {
    return [...this.byWindow.keys()];
  }
}
