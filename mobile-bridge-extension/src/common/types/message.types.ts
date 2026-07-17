export interface InboundMessage<T = unknown> {
  id: string;
  channel: string;
  action: string;
  payload?: T;
  window?: string;
}

export interface OutboundMessage<T = unknown> {
  id?: string;
  channel: string;
  event: string;
  payload?: T;
  error?: string;
  window?: string;
}

export type RelayFrame = InboundMessage | OutboundMessage;

export interface IClientSession {
  readonly id: string;
  send(message: RelayFrame): void;
  close(): void;
}

export interface IBroadcaster {
  broadcast(message: OutboundMessage): void;
  sendTo(clientId: string, message: OutboundMessage): void;
}

export interface IFrameRelay {
  handleMemberFrame(raw: string, client: IClientSession): boolean;
  targetsAnotherWindow(message: InboundMessage): boolean;
  forward(message: InboundMessage, client: IClientSession): void;
}

export interface IMessageHandler {
  readonly channel: string;
  handle(message: InboundMessage, client: IClientSession): Promise<void> | void;
}

export type ActionHandler = (
  message: InboundMessage<any>,
  client: IClientSession
) => Promise<void> | void;
