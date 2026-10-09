import { BaseDisposable } from './base-disposable';
import { LoggerService } from '../services/logger.service';
import { COMMON_EVENTS } from '../constants';
import {
  ActionHandler,
  IBroadcaster,
  IClientSession,
  IMessageHandler,
  InboundMessage,
  OutboundMessage
} from '../types';

export abstract class BaseController extends BaseDisposable implements IMessageHandler {
  protected readonly logger = LoggerService.instance;

  abstract readonly channel: string;
  protected abstract readonly actions: Record<string, ActionHandler>;

  constructor(protected readonly broadcaster: IBroadcaster) {
    super();
  }

  async handle(message: InboundMessage, client: IClientSession): Promise<void> {
    const action = this.actions[message.action];
    if (!action) {
      client.send(this.errorResponse(message, `Unknown action: ${message.action}`));
      return;
    }

    try {
      await action.call(this, message, client);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      this.logger.error(`[${this.channel}] ${message.action} failed: ${reason}`);
      client.send(this.errorResponse(message, reason));
    }
  }

  protected response<T>(message: InboundMessage, event: string, payload?: T): OutboundMessage<T> {
    return { id: message.id, channel: this.channel, event, payload, window: message.window };
  }

  protected errorResponse(message: InboundMessage, error: string): OutboundMessage {
    return {
      id: message.id,
      channel: this.channel,
      event: COMMON_EVENTS.ERROR,
      error,
      window: message.window
    };
  }

  protected emit<T>(event: string, payload?: T, window?: string): void {
    this.broadcaster.broadcast({ channel: this.channel, event, payload, window });
  }
}
