import { WebSocket, WebSocketServer } from 'ws';
import { BaseService } from '../../common/core';
import { ERRNO } from '../../common/constants';
import { ConfigService } from '../../common/services';
import { IBroadcaster, IClientSession, OutboundMessage } from '../../common/types';
import { ClientSession } from './client-session';
import { MessageRouter } from './message-router';

export class ConnectionServer extends BaseService implements IBroadcaster {
  private server: WebSocketServer | undefined;
  private boundHost: string | undefined;
  private boundPort: number | undefined;
  private readonly clients = new Map<string, { session: ClientSession; socket: WebSocket }>();
  private readonly disconnectListeners = new Set<(clientId: string) => void>();
  private readonly errorListeners = new Set<(reason: string) => void>();
  private readonly relayTargets = new Set<IClientSession>();
  private failure: string | undefined;

  onListening: (() => void) | undefined;
  onBindConflict: (() => void) | undefined;

  constructor(
    private readonly router: MessageRouter,
    private readonly config: ConfigService
  ) {
    super();
  }

  onDisconnect(listener: (clientId: string) => void): void {
    this.disconnectListeners.add(listener);
  }

  onError(listener: (reason: string) => void): void {
    this.errorListeners.add(listener);
  }

  get running(): boolean {
    return this.server !== undefined;
  }

  get lastError(): string | undefined {
    return this.failure;
  }

  get host(): string {
    return this.boundHost ?? this.config.connection.host;
  }

  get port(): number {
    return this.boundPort ?? this.config.connection.port;
  }

  start(port?: number): void {
    if (this.server) {
      return;
    }
    const host = this.config.connection.host;
    const target = port ?? this.config.connection.port;
    const server = new WebSocketServer({ host, port: target });
    this.server = server;
    this.boundHost = host;
    this.boundPort = target;
    server.on('listening', () => {
      this.failure = undefined;
      this.logger.info(`Listening on ws://${host}:${target}`);
      this.onListening?.();
    });
    server.on('connection', (socket) => this.onConnection(socket));
    server.on('error', (error) => this.onServerError(error));
  }

  private onServerError(error: Error): void {
    if ((error as NodeJS.ErrnoException).code === ERRNO.ADDRESS_IN_USE) {
      this.discardServer();
      this.onBindConflict?.();
      return;
    }
    const reason = error.message;
    this.discardServer();
    this.failure = reason;
    this.logger.error(`Server failed on ${this.config.connection.host}: ${reason}`);
    for (const listener of this.errorListeners) {
      listener(reason);
    }
  }

  private discardServer(): void {
    this.server?.removeAllListeners();
    this.server?.close();
    this.server = undefined;
    this.boundHost = undefined;
    this.boundPort = undefined;
  }

  stop(): void {
    for (const { socket } of this.clients.values()) {
      socket.terminate();
    }
    this.clients.clear();
    this.server?.close();
    this.server = undefined;
    this.boundPort = undefined;
    this.boundHost = undefined;
  }

  restart(port: number): void {
    this.stop();
    this.start(port);
  }

  attachRelay(target: IClientSession): void {
    this.relayTargets.add(target);
  }

  detachRelay(target: IClientSession): void {
    this.relayTargets.delete(target);
  }

  broadcast(message: OutboundMessage): void {
    const data = JSON.stringify(message);
    for (const { socket } of this.clients.values()) {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(data);
      }
    }
    for (const target of this.relayTargets) {
      target.send(message);
    }
  }

  sendTo(clientId: string, message: OutboundMessage): void {
    this.clients.get(clientId)?.session.send(message);
  }

  dispose(): void {
    this.stop();
    super.dispose();
  }

  private onConnection(socket: WebSocket): void {
    const session = new ClientSession(socket);
    this.clients.set(session.id, { session, socket });
    this.logger.info(`Client connected: ${session.id}`);

    socket.on('message', (data) => {
      void this.router.route(data.toString(), session);
    });
    socket.on('close', () => {
      this.clients.delete(session.id);
      for (const listener of this.disconnectListeners) {
        listener(session.id);
      }
      this.logger.info(`Client disconnected: ${session.id}`);
    });
    socket.on('error', (error) => {
      this.logger.warn(`Client ${session.id} error: ${error.message}`);
    });
  }
}
