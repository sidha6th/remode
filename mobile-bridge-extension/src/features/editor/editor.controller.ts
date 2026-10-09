import * as vscode from 'vscode';
import { BaseController } from '../../common/core';
import { CHANNELS } from '../../common/constants';
import { ActionHandler, IBroadcaster, IClientSession, InboundMessage } from '../../common/types';
import { PresenceService } from '../presence';
import { EDITOR_ACTIONS, EDITOR_ERRORS, EDITOR_EVENTS } from './constants/editor.constants';
import { EditorService } from './editor.service';
import {
  EditorCloseRequest,
  EditorCompletionsRequest,
  EditorFocusRequest,
  EditorFormatRequest,
  EditorHoverRequest,
  EditorOpenRequest,
  EditorSaveRequest,
  EditorSignatureRequest,
  EditorTokensRequest
} from './types/editor.types';

export class EditorController extends BaseController {
  readonly channel = CHANNELS.EDITOR;
  private lastPublished = '';

  protected readonly actions: Record<string, ActionHandler> = {
    [EDITOR_ACTIONS.LIST]: this.onList,
    [EDITOR_ACTIONS.OPEN]: this.onOpen,
    [EDITOR_ACTIONS.CLOSE]: this.onClose,
    [EDITOR_ACTIONS.FOCUS]: this.onFocus,
    [EDITOR_ACTIONS.SAVE]: this.onSave,
    [EDITOR_ACTIONS.TOKENS]: this.onTokens,
    [EDITOR_ACTIONS.FORMAT]: this.onFormat,
    [EDITOR_ACTIONS.HOVER]: this.onHover,
    [EDITOR_ACTIONS.COMPLETIONS]: this.onCompletions,
    [EDITOR_ACTIONS.SIGNATURE]: this.onSignature
  };

  constructor(
    broadcaster: IBroadcaster,
    private readonly service: EditorService,
    private readonly presence: PresenceService
  ) {
    super(broadcaster);
    this.track(service);
  }

  initialize(): void {
    this.track(vscode.window.tabGroups.onDidChangeTabs(() => this.publish()));
    this.track(vscode.workspace.onDidSaveTextDocument(() => this.publish()));
    this.track(vscode.workspace.onDidChangeTextDocument(() => this.publish()));
    this.track(vscode.workspace.onDidCloseTextDocument(() => this.publish()));
  }

  private publish(): void {
    const editors = this.service.listOpenEditors();
    const serialized = JSON.stringify(editors);
    if (serialized === this.lastPublished) {
      return;
    }
    this.lastPublished = serialized;
    this.emit(EDITOR_EVENTS.EDITORS, editors, this.presence.selfId);
  }

  private onList(message: InboundMessage, client: IClientSession): void {
    client.send(this.response(message, EDITOR_EVENTS.EDITORS, this.service.listOpenEditors()));
  }

  private async onOpen(message: InboundMessage<EditorOpenRequest>, client: IClientSession): Promise<void> {
    const request = message.payload;
    if (!request?.path) {
      client.send(this.errorResponse(message, EDITOR_ERRORS.MISSING_PATH));
      return;
    }
    client.send(this.response(message, EDITOR_EVENTS.OPENED, await this.service.open(request.path)));
    this.publish();
  }

  private async onClose(message: InboundMessage<EditorCloseRequest>, client: IClientSession): Promise<void> {
    const request = message.payload;
    if (!request?.path) {
      client.send(this.errorResponse(message, EDITOR_ERRORS.MISSING_PATH));
      return;
    }
    client.send(this.response(message, EDITOR_EVENTS.EDITORS, await this.service.close(request.path)));
    this.publish();
  }

  private async onFocus(message: InboundMessage<EditorFocusRequest>, client: IClientSession): Promise<void> {
    const request = message.payload;
    if (!request?.path) {
      client.send(this.errorResponse(message, EDITOR_ERRORS.MISSING_PATH));
      return;
    }
    await this.service.focus(request.path);
    this.publish();
  }

  private async onSave(message: InboundMessage<EditorSaveRequest>, client: IClientSession): Promise<void> {
    const request = message.payload;
    if (!request?.path) {
      client.send(this.errorResponse(message, EDITOR_ERRORS.MISSING_PATH));
      return;
    }
    if (request.content === undefined) {
      client.send(this.errorResponse(message, EDITOR_ERRORS.MISSING_CONTENT));
      return;
    }
    client.send(this.response(message, EDITOR_EVENTS.SAVED, await this.service.save(request.path, request.content)));
    this.publish();
  }

  private async onTokens(message: InboundMessage<EditorTokensRequest>, client: IClientSession): Promise<void> {
    const request = message.payload;
    if (!request?.path) {
      client.send(this.errorResponse(message, EDITOR_ERRORS.MISSING_PATH));
      return;
    }
    client.send(this.response(message, EDITOR_EVENTS.TOKENS, await this.service.semanticTokens(request.path)));
  }

  private async onFormat(message: InboundMessage<EditorFormatRequest>, client: IClientSession): Promise<void> {
    const request = message.payload;
    if (!request?.path) {
      client.send(this.errorResponse(message, EDITOR_ERRORS.MISSING_PATH));
      return;
    }
    if (request.content === undefined) {
      client.send(this.errorResponse(message, EDITOR_ERRORS.MISSING_CONTENT));
      return;
    }
    client.send(this.response(message, EDITOR_EVENTS.FORMATTED, await this.service.format(request.path, request.content)));
  }

  private async onHover(message: InboundMessage<EditorHoverRequest>, client: IClientSession): Promise<void> {
    const request = message.payload;
    if (!request?.path) {
      client.send(this.errorResponse(message, EDITOR_ERRORS.MISSING_PATH));
      return;
    }
    const hover = await this.service.hover(request.path, request.line, request.character);
    client.send(this.response(message, EDITOR_EVENTS.HOVER, hover));
  }

  private async onCompletions(message: InboundMessage<EditorCompletionsRequest>, client: IClientSession): Promise<void> {
    const request = message.payload;
    if (!request?.path || request.content === undefined) {
      client.send(this.errorResponse(message, EDITOR_ERRORS.MISSING_CONTENT));
      return;
    }
    client.send(this.response(message, EDITOR_EVENTS.COMPLETIONS, await this.service.completions(request)));
  }

  private async onSignature(message: InboundMessage<EditorSignatureRequest>, client: IClientSession): Promise<void> {
    const request = message.payload;
    if (!request?.path || request.content === undefined) {
      client.send(this.errorResponse(message, EDITOR_ERRORS.MISSING_CONTENT));
      return;
    }
    client.send(this.response(message, EDITOR_EVENTS.SIGNATURE, await this.service.signature(request)));
  }
}
