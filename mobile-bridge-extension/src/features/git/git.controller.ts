import { BaseController } from '../../common/core';
import { CHANNELS } from '../../common/constants';
import { ActionHandler, IBroadcaster, IClientSession, InboundMessage } from '../../common/types';
import { GIT_ACTIONS, GIT_EVENTS } from './constants/git.constants';
import { GitService } from './git.service';
import { GitRepository } from './types/git.types';

export class GitController extends BaseController {
  readonly channel = CHANNELS.GIT;

  protected readonly actions: Record<string, ActionHandler> = {
    [GIT_ACTIONS.STATUS]: this.onStatus
  };

  constructor(broadcaster: IBroadcaster, private readonly service: GitService) {
    super(broadcaster);
    this.track(service);
  }

  async initialize(): Promise<void> {
    const api = await this.service.activate();
    if (!api) {
      return;
    }
    api.repositories.forEach((repo) => this.subscribe(repo));
    this.track(api.onDidOpenRepository((repo) => this.subscribe(repo)));
  }

  private subscribe(repo: GitRepository): void {
    this.track(repo.state.onDidChange(() => this.emit(GIT_EVENTS.STATUS, this.service.status())));
  }

  private onStatus(message: InboundMessage, client: IClientSession): void {
    client.send(this.response(message, GIT_EVENTS.STATUS, this.service.status()));
  }
}
