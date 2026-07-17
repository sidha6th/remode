import { BaseService } from '../../common/core';
import { CHANNELS, COMMON_EVENTS } from '../../common/constants';
import { IBroadcaster, IClientSession, InboundMessage, OutboundMessage } from '../../common/types';
import { PresenceService } from '../presence';
import { MemberRegistry } from './member-registry';
import { PendingRelay } from './types/hub.types';

export class HubRelay extends BaseService {
  private readonly pending = new Map<string, PendingRelay>();

  constructor(
    private readonly registry: MemberRegistry,
    private readonly presence: PresenceService,
    private readonly broadcaster: IBroadcaster
  ) {
    super();
  }

  isMember(client: IClientSession): boolean {
    return this.registry.windowFor(client.id) !== undefined;
  }

  targetsAnotherWindow(message: InboundMessage): boolean {
    if (message.channel === CHANNELS.HUB) {
      return false;
    }
    return message.window !== undefined && message.window !== this.presence.selfId;
  }

  forward(message: InboundMessage, client: IClientSession): void {
    const window = message.window as string;
    const member = this.registry.get(window);
    if (!member) {
      client.send(this.unreachable(message, window));
      return;
    }
    this.pending.set(message.id, { clientId: client.id, window, channel: message.channel });
    member.send(message);
  }

  handleMemberFrame(raw: string, client: IClientSession): boolean {
    const window = this.registry.windowFor(client.id);
    if (!window) {
      return false;
    }
    const frame = this.parseFrame(raw);
    if (!frame) {
      return false;
    }
    const stamped: OutboundMessage = { ...frame, window };
    const route = frame.id ? this.pending.get(frame.id) : undefined;
    if (route) {
      this.pending.delete(frame.id as string);
      this.broadcaster.sendTo(route.clientId, stamped);
    } else {
      this.broadcaster.broadcast(stamped);
    }
    return true;
  }

  releaseWindow(windowId: string): void {
    for (const [id, route] of this.pending) {
      if (route.window !== windowId) {
        continue;
      }
      this.pending.delete(id);
      this.broadcaster.sendTo(route.clientId, {
        id,
        channel: route.channel,
        event: COMMON_EVENTS.ERROR,
        error: `Window ${windowId} disconnected before responding`,
        window: windowId
      });
    }
  }

  private parseFrame(raw: string): OutboundMessage | undefined {
    try {
      const data = JSON.parse(raw) as Partial<OutboundMessage>;
      return typeof data.event === 'string' && typeof data.channel === 'string'
        ? (data as OutboundMessage)
        : undefined;
    } catch {
      return undefined;
    }
  }

  private unreachable(message: InboundMessage, window: string): OutboundMessage {
    return {
      id: message.id,
      channel: message.channel,
      event: COMMON_EVENTS.ERROR,
      error: `Window ${window} is not reachable`,
      window
    };
  }
}
