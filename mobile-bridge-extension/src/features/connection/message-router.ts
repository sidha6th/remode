import { IClientSession, IFrameRelay, IMessageHandler } from '../../common/types';
import { LoggerService } from '../../common/services';
import { parseInbound } from '../../common/helpers';
import { COMMON_EVENTS } from '../../common/constants';

export class MessageRouter {
  private readonly handlers = new Map<string, IMessageHandler>();
  private readonly logger = LoggerService.instance;
  private relay: IFrameRelay | undefined;

  register(handler: IMessageHandler): void {
    this.handlers.set(handler.channel, handler);
  }

  useRelay(relay: IFrameRelay): void {
    this.relay = relay;
  }

  async route(raw: string, client: IClientSession): Promise<void> {
    if (this.relay?.handleMemberFrame(raw, client)) {
      return;
    }

    const message = parseInbound(raw);
    if (!message) {
      this.logger.warn('Discarded malformed message');
      return;
    }

    if (this.relay?.targetsAnotherWindow(message)) {
      this.relay.forward(message, client);
      return;
    }

    const handler = this.handlers.get(message.channel);
    if (!handler) {
      client.send({
        id: message.id,
        channel: message.channel,
        event: COMMON_EVENTS.ERROR,
        error: `Unknown channel: ${message.channel}`
      });
      return;
    }

    await handler.handle(message, client);
  }
}
