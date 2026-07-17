import * as vscode from 'vscode';
import { BaseController } from '../../common/core';
import { ConfigService } from '../../common/services';
import { CHANNELS } from '../../common/constants';
import { ActionHandler, IBroadcaster, IClientSession, InboundMessage } from '../../common/types';
import { PresenceService } from '../presence';
import {
  DEFAULT_TERMINAL,
  TERMINAL_ACTIONS,
  TERMINAL_EVENTS,
  TERMINAL_STATUS
} from './constants/terminal.constants';
import { TerminalService } from './terminal.service';
import { toTerminalSummary } from './helpers/summary';
import { isRetryableSpawnFailure } from './helpers/spawn-failure';
import {
  CreateTerminalPayload,
  TerminalAttachPayload,
  ITerminalPresenter,
  TerminalCreatedPayload,
  TerminalGonePayload,
  TerminalInputPayload,
  TerminalKillPayload,
  TerminalResizePayload
} from './types/terminal.types';

export class TerminalController extends BaseController {
  readonly channel = CHANNELS.TERMINAL;

  protected readonly actions: Record<string, ActionHandler> = {
    [TERMINAL_ACTIONS.CREATE]: this.onCreate,
    [TERMINAL_ACTIONS.INPUT]: this.onInput,
    [TERMINAL_ACTIONS.RESIZE]: this.onResize,
    [TERMINAL_ACTIONS.KILL]: this.onKill,
    [TERMINAL_ACTIONS.LIST]: this.onList,
    [TERMINAL_ACTIONS.ATTACH]: this.onAttach
  };

  constructor(
    broadcaster: IBroadcaster,
    private readonly service: TerminalService,
    private readonly config: ConfigService,
    private readonly presence: PresenceService,
    private readonly presenter: ITerminalPresenter
  ) {
    super(broadcaster);
    this.service.onData((sessionId, data) => this.emit(TERMINAL_EVENTS.DATA, { sessionId, data }, this.window));
    this.service.onExit((sessionId, code) => this.emit(TERMINAL_EVENTS.EXIT, { sessionId, code }, this.window));
    this.service.onCreated((info) =>
      this.emit<TerminalCreatedPayload>(
        TERMINAL_EVENTS.CREATED,
        { status: TERMINAL_STATUS.SUCCESS, terminal: toTerminalSummary(info) },
        this.window
      )
    );
  }

  private get window(): string {
    return this.presence.selfId;
  }

  private onCreate(message: InboundMessage<CreateTerminalPayload>, client: IClientSession): void {
    const payload = message.payload ?? {};
    try {
      const session = this.service.create({
        shell: payload.shell || this.config.shell || DEFAULT_TERMINAL.SHELL,
        cwd: payload.cwd || this.defaultCwd(),
        cols: payload.cols ?? DEFAULT_TERMINAL.COLS,
        rows: payload.rows ?? DEFAULT_TERMINAL.ROWS,
        name: payload.name || DEFAULT_TERMINAL.NAME
      });
      this.presenter.present(session);
      client.send(
        this.response<TerminalCreatedPayload>(message, TERMINAL_EVENTS.CREATED, {
          status: TERMINAL_STATUS.SUCCESS,
          terminal: toTerminalSummary(session.info)
        })
      );
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      this.logger.error(`Terminal create failed: ${reason}`);
      client.send(
        this.response<TerminalCreatedPayload>(message, TERMINAL_EVENTS.CREATED, {
          status: TERMINAL_STATUS.FAILED,
          error: reason,
          retryable: isRetryableSpawnFailure(error)
        })
      );
    }
  }

  private onInput(message: InboundMessage<TerminalInputPayload>): void {
    const payload = message.payload;
    if (!payload) {
      return;
    }
    this.service.get(payload.sessionId)?.write(payload.data);
  }

  private onResize(message: InboundMessage<TerminalResizePayload>): void {
    const payload = message.payload;
    if (!payload) {
      return;
    }
    this.service.get(payload.sessionId)?.resize({ cols: payload.cols, rows: payload.rows });
  }

  private onKill(message: InboundMessage<TerminalKillPayload>, client: IClientSession): void {
    const payload = message.payload;
    if (!payload) {
      return;
    }
    const killed = this.service.kill(payload.sessionId);
    client.send(this.response(message, TERMINAL_EVENTS.KILLED, { sessionId: payload.sessionId, killed }));
  }

  private onList(message: InboundMessage, client: IClientSession): void {
    client.send(this.response(message, TERMINAL_EVENTS.LIST, this.service.list()));
  }

  private async onAttach(message: InboundMessage<TerminalAttachPayload>, client: IClientSession): Promise<void> {
    const payload = message.payload;
    if (!payload) {
      client.send(this.errorResponse(message, 'attach requires a sessionId'));
      return;
    }
    const session = this.service.get(payload.sessionId);
    if (!session) {
      client.send({
        ...this.response<TerminalGonePayload>(message, TERMINAL_EVENTS.EXIT, {
          sessionId: payload.sessionId,
          code: null
        }),
        window: this.window
      });
      return;
    }
    if (payload.cols && payload.rows) {
      session.resize({ cols: payload.cols, rows: payload.rows });
    }
    client.send(
      this.response(message, TERMINAL_EVENTS.DATA, {
        sessionId: session.id,
        data: await session.snapshot(payload.lines)
      })
    );
  }

  private defaultCwd(): string {
    return vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ?? process.cwd();
  }
}
