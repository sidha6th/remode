import { WebSocket } from 'ws';
import { IClientSession, OutboundMessage } from '../../common/types';
import { generateId } from '../../common/utils';

export class ClientSession implements IClientSession {
  readonly id = generateId('client');

  constructor(private readonly socket: WebSocket) {}

  send(message: OutboundMessage): void {
    if (this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message));
    }
  }

  close(): void {
    this.socket.close();
  }
}
