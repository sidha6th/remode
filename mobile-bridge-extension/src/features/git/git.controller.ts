import { BaseController } from '../../common/core';
import { CHANNELS } from '../../common/constants';
import { ActionHandler, IBroadcaster, IClientSession, InboundMessage } from '../../common/types';
import { PresenceService } from '../presence';
import {
  GIT_ACTIONS,
  GIT_CONTENT_ERRORS,
  GIT_EVENTS,
  GIT_HUNK_ERRORS,
  GIT_STAGE_ERRORS
} from './constants/git.constants';
import { GitService } from './git.service';
import {
  GitContentPayload,
  GitContentRequest,
  GitHunkRequest,
  GitRepository,
  GitStageAllRequest,
  GitStageRequest,
  GitTreePayload
} from './types/git.types';

export class GitController extends BaseController {
  readonly channel = CHANNELS.GIT;

  protected readonly actions: Record<string, ActionHandler> = {
    [GIT_ACTIONS.STATUS]: this.onStatus,
    [GIT_ACTIONS.TREE]: this.onTree,
    [GIT_ACTIONS.CONTENT]: this.onContent,
    [GIT_ACTIONS.STAGE]: this.onStage,
    [GIT_ACTIONS.UNSTAGE]: this.onUnstage,
    [GIT_ACTIONS.STAGE_ALL]: this.onStageAll,
    [GIT_ACTIONS.UNSTAGE_ALL]: this.onUnstageAll,
    [GIT_ACTIONS.STAGE_HUNK]: this.onStageHunk,
    [GIT_ACTIONS.REVERT_HUNK]: this.onRevertHunk
  };

  constructor(
    broadcaster: IBroadcaster,
    private readonly service: GitService,
    private readonly presence: PresenceService
  ) {
    super(broadcaster);
    this.track(service);
  }

  async initialize(): Promise<void> {
    const api = await this.service.activate();
    if (!api) {
      return;
    }
    api.repositories.forEach((repo) => this.subscribe(repo));
    this.track(
      api.onDidOpenRepository((repo) => {
        this.subscribe(repo);
        this.publish();
      })
    );
    this.track(api.onDidCloseRepository(() => this.publish()));
  }

  private subscribe(repo: GitRepository): void {
    this.track(repo.state.onDidChange(() => this.publish()));
  }

  private publish(): void {
    this.emit(GIT_EVENTS.STATUS, this.service.status());
    this.emit(GIT_EVENTS.TREE, this.service.tree(), this.presence.selfId);
  }

  private onStatus(message: InboundMessage, client: IClientSession): void {
    client.send(this.response(message, GIT_EVENTS.STATUS, this.service.status()));
  }

  private onTree(message: InboundMessage, client: IClientSession): void {
    client.send(this.response(message, GIT_EVENTS.TREE, this.service.tree()));
  }

  private async onStage(message: InboundMessage<GitStageRequest>, client: IClientSession): Promise<void> {
    await this.applyStage(message, client, (request) => this.service.stage(request));
  }

  private async onUnstage(message: InboundMessage<GitStageRequest>, client: IClientSession): Promise<void> {
    await this.applyStage(message, client, (request) => this.service.unstage(request));
  }

  private async applyStage(
    message: InboundMessage<GitStageRequest>,
    client: IClientSession,
    apply: (request: GitStageRequest) => Promise<GitTreePayload>
  ): Promise<void> {
    const request = message.payload;
    if (!request?.path) {
      client.send(this.errorResponse(message, GIT_STAGE_ERRORS.MISSING_PATH));
      return;
    }
    client.send(this.response(message, GIT_EVENTS.TREE, await apply(request)));
  }

  private async onStageAll(message: InboundMessage<GitStageAllRequest>, client: IClientSession): Promise<void> {
    await this.applyStageAll(message, client, (request) => this.service.stageAll(request));
  }

  private async onUnstageAll(message: InboundMessage<GitStageAllRequest>, client: IClientSession): Promise<void> {
    await this.applyStageAll(message, client, (request) => this.service.unstageAll(request));
  }

  private async applyStageAll(
    message: InboundMessage<GitStageAllRequest>,
    client: IClientSession,
    apply: (request: GitStageAllRequest) => Promise<GitTreePayload>
  ): Promise<void> {
    const request = message.payload;
    if (!request?.root) {
      client.send(this.errorResponse(message, GIT_STAGE_ERRORS.NO_REPOSITORY));
      return;
    }
    client.send(this.response(message, GIT_EVENTS.TREE, await apply(request)));
  }

  private async onContent(message: InboundMessage<GitContentRequest>, client: IClientSession): Promise<void> {
    const request = message.payload;
    if (!request?.path) {
      client.send(this.errorResponse(message, GIT_CONTENT_ERRORS.MISSING_PATH));
      return;
    }
    client.send(this.response(message, GIT_EVENTS.CONTENT, await this.service.content(request)));
  }

  private async onStageHunk(message: InboundMessage<GitHunkRequest>, client: IClientSession): Promise<void> {
    await this.applyHunk(message, client, (request) => this.service.stageHunk(request));
  }

  private async onRevertHunk(message: InboundMessage<GitHunkRequest>, client: IClientSession): Promise<void> {
    await this.applyHunk(message, client, (request) => this.service.revertHunk(request));
  }

  private async applyHunk(
    message: InboundMessage<GitHunkRequest>,
    client: IClientSession,
    apply: (request: GitHunkRequest) => Promise<GitContentPayload>
  ): Promise<void> {
    const request = message.payload;
    if (!request?.path || request.content === undefined) {
      client.send(this.errorResponse(message, GIT_HUNK_ERRORS.MISSING));
      return;
    }
    client.send(this.response(message, GIT_EVENTS.CONTENT, await apply(request)));
    this.publish();
  }
}
