import { BaseController } from '../../common/core';
import { CHANNELS } from '../../common/constants';
import { ActionHandler, IBroadcaster, IClientSession, InboundMessage } from '../../common/types';
import { TerminalService, TerminalSummary, toTerminalSummary } from '../terminal';
import { PresenceService } from '../presence';
import { RESOURCE_QUERY, RESOURCE_SEGMENTS } from './constants/resource.constants';
import { parseResourceUrl } from './helpers/url';
import { ResourceSegment } from './types/resource.types';

export class ResourceController extends BaseController {
  readonly channel = CHANNELS.RESOURCE;
  protected readonly actions: Record<string, ActionHandler> = {};

  constructor(
    broadcaster: IBroadcaster,
    private readonly terminals: TerminalService,
    private readonly presence: PresenceService
  ) {
    super(broadcaster);
    this.presence.onChanged((windows) => this.emit(RESOURCE_SEGMENTS.SESSIONS, windows));
  }

  async handle(message: InboundMessage, client: IClientSession): Promise<void> {
    const url = message.action;
    const { segments, query } = parseResourceUrl(url);
    const limit = this.limit(query);

    if (this.isSessions(segments)) {
      client.send(this.response(message, url, this.paged(this.presence.list(), limit)));
      return;
    }
    if (this.isSessionTerminals(segments)) {
      const sessionId = segments[0].id;
      if (!sessionId || sessionId !== this.presence.selfId) {
        client.send(this.errorResponse(message, `Window ${sessionId ?? ''} is not this window`));
        return;
      }
      client.send(this.response(message, url, this.paged(this.listTerminals(), limit)));
      return;
    }
    client.send(this.errorResponse(message, `Unknown resource: ${url}`));
  }

  private isSessions(segments: ResourceSegment[]): boolean {
    return segments.length === 1 && segments[0].resource === RESOURCE_SEGMENTS.SESSIONS;
  }

  private isSessionTerminals(segments: ResourceSegment[]): boolean {
    return (
      segments.length === 2 &&
      segments[0].resource === RESOURCE_SEGMENTS.SESSION &&
      segments[1].resource === RESOURCE_SEGMENTS.TERMINALS
    );
  }

  private listTerminals(): TerminalSummary[] {
    return this.terminals.list().map(toTerminalSummary);
  }

  private limit(query: URLSearchParams): number | undefined {
    const raw = query.get(RESOURCE_QUERY.LIMIT);
    const value = raw ? Number(raw) : Number.NaN;
    return Number.isFinite(value) && value > 0 ? value : undefined;
  }

  private paged<T>(list: T[], limit: number | undefined): T[] {
    return limit ? list.slice(0, limit) : list;
  }
}
