import { WebSocket } from 'ws';
import { LoggerService } from '../../common/services';
import { generateId } from '../../common/utils';
import { CHANNELS } from '../../common/constants';
import { IClientSession, RelayFrame } from '../../common/types';
import { HUB_ACTIONS } from './constants/hub.constants';
import { MemberRegistration } from './types/hub.types';

export class HubClient implements IClientSession {
  readonly id = generateId('hub');
  private socket: WebSocket | undefined;
  private readonly logger = LoggerService.instance;

  constructor(
    private readonly url: string,
    private readonly registration: MemberRegistration,
    private readonly onClosed: () => void,
    private readonly onFrame: (raw: string, client: IClientSession) => void
  ) {}

  connect(): void {
    if (this.socket) {
      return;
    }
    const socket = new WebSocket(this.url);
    this.socket = socket;
    socket.on('open', () => {
      this.write({
        id: '',
        channel: CHANNELS.HUB,
        action: HUB_ACTIONS.REGISTER,
        payload: this.registration
      });
      this.logger.info(`Joined hub as member ${this.registration.windowId}`);
    });
    socket.on('message', (data) => this.onFrame(data.toString(), this));
    socket.on('close', () => {
      this.socket = undefined;
      this.onClosed();
    });
    socket.on('error', () => {
      socket.close();
    });
  }

  send(message: RelayFrame): void {
    this.write({ ...message, window: this.registration.windowId });
  }

  private write(frame: RelayFrame): void {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(frame));
    }
  }

  close(): void {
    this.socket?.close();
    this.socket = undefined;
  }
}
