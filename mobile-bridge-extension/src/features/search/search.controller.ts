import { BaseController } from '../../common/core';
import { CHANNELS } from '../../common/constants';
import { ActionHandler, IBroadcaster, IClientSession, InboundMessage } from '../../common/types';
import { SEARCH_ACTIONS, SEARCH_EVENTS } from './constants/search.constants';
import { SearchService } from './search.service';
import { SearchQuery } from './types/search.types';

export class SearchController extends BaseController {
  readonly channel = CHANNELS.SEARCH;

  protected readonly actions: Record<string, ActionHandler> = {
    [SEARCH_ACTIONS.QUERY]: this.onQuery
  };

  constructor(
    broadcaster: IBroadcaster,
    private readonly service: SearchService
  ) {
    super(broadcaster);
    this.track(service);
  }

  private async onQuery(message: InboundMessage<SearchQuery>, client: IClientSession): Promise<void> {
    const query = message.payload?.query ?? '';
    const results = await this.service.search({ ...message.payload, query });
    client.send(this.response(message, SEARCH_EVENTS.RESULTS, results));
  }
}
