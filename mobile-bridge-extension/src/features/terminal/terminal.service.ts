import { BaseService } from '../../common/core';
import { TerminalSession } from './terminal.session';
import { ensureSpawnHelperExecutable } from './helpers/spawn-helper';
import {
  TerminalCreatedListener,
  TerminalDataListener,
  TerminalExitListener,
  TerminalInfo,
  TerminalSessionOptions
} from './types/terminal.types';

export class TerminalService extends BaseService {
  private readonly sessions = new Map<string, TerminalSession>();
  private readonly dataListeners = new Set<TerminalDataListener>();
  private readonly exitListeners = new Set<TerminalExitListener>();
  private readonly createdListeners = new Set<TerminalCreatedListener>();

  constructor() {
    super();
    ensureSpawnHelperExecutable();
  }

  onData(listener: TerminalDataListener): void {
    this.dataListeners.add(listener);
  }

  onExit(listener: TerminalExitListener): void {
    this.exitListeners.add(listener);
  }

  onCreated(listener: TerminalCreatedListener): void {
    this.createdListeners.add(listener);
  }

  create(options: TerminalSessionOptions): TerminalSession {
    const session = new TerminalSession(options);
    this.sessions.set(session.id, session);
    session.onData((data) => this.dataListeners.forEach((listener) => listener(session.id, data)));
    session.onExit((code) => {
      this.sessions.delete(session.id);
      session.dispose();
      this.exitListeners.forEach((listener) => listener(session.id, code));
    });
    this.logger.info(`Terminal created: ${session.id} (${options.shell})`);
    for (const listener of this.createdListeners) {
      listener(session.info);
    }
    return session;
  }

  get(id: string): TerminalSession | undefined {
    return this.sessions.get(id);
  }

  list(): TerminalInfo[] {
    return [...this.sessions.values()].map((session) => session.info);
  }

  kill(id: string): boolean {
    const session = this.sessions.get(id);
    if (!session) {
      return false;
    }
    session.kill();
    session.dispose();
    this.sessions.delete(id);
    return true;
  }

  remove(id: string): void {
    this.sessions.delete(id);
  }

  dispose(): void {
    for (const session of this.sessions.values()) {
      session.kill();
      session.dispose();
    }
    this.sessions.clear();
    super.dispose();
  }
}
