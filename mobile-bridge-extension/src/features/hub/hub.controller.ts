import { BaseController } from '../../common/core';
import { CHANNELS } from '../../common/constants';
import { ActionHandler, IBroadcaster, IClientSession, InboundMessage } from '../../common/types';
import { HUB_ACTIONS } from './constants/hub.constants';
import { MemberRegistration } from './types/hub.types';
import { MemberRegistry } from './member-registry';

export class HubController extends BaseController {
  readonly channel = CHANNELS.HUB;

  protected readonly actions: Record<string, ActionHandler> = {
    [HUB_ACTIONS.REGISTER]: this.onRegister
  };

  constructor(
    broadcaster: IBroadcaster,
    private readonly registry: MemberRegistry
  ) {
    super(broadcaster);
  }

  private onRegister(message: InboundMessage<MemberRegistration>, client: IClientSession): void {
    const payload = message.payload;
    if (!payload?.windowId) {
      return;
    }
    this.registry.add(payload.windowId, client);
  }
}
