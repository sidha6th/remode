import * as pty from 'node-pty';
import { Terminal } from '@xterm/headless';
import { SerializeAddon } from '@xterm/addon-serialize';
import { generateId } from '../../common/utils';
import { DEFAULT_TERMINAL } from './constants/terminal.constants';
import { TerminalInfo, TerminalSessionOptions, TerminalSize } from './types/terminal.types';

export class TerminalSession {
  readonly id = generateId('term');
  private readonly process: pty.IPty;
  private readonly emulator: Terminal;
  private readonly serializer: SerializeAddon;
  private deliberate = false;
  private disposed = false;

  constructor(private readonly options: TerminalSessionOptions) {
    this.process = pty.spawn(options.shell, [], {
      name: DEFAULT_TERMINAL.TERM,
      cols: options.cols,
      rows: options.rows,
      cwd: options.cwd,
      env: process.env as Record<string, string>
    });
    this.emulator = new Terminal({
      cols: options.cols,
      rows: options.rows,
      scrollback: DEFAULT_TERMINAL.SCROLLBACK,
      allowProposedApi: true
    });
    this.serializer = new SerializeAddon();
    this.emulator.loadAddon(this.serializer);
    this.process.onData((data) => this.emulator.write(data));
  }

  async snapshot(lines: number = DEFAULT_TERMINAL.SNAPSHOT_LINES): Promise<string> {
    await this.flush();
    return this.serializer.serialize({ scrollback: Math.max(0, lines) });
  }

  private flush(): Promise<void> {
    return new Promise((resolve) => this.emulator.write('', resolve));
  }

  resize(size: TerminalSize): void {
    if (size.cols === this.emulator.cols && size.rows === this.emulator.rows) {
      return;
    }
    this.process.resize(size.cols, size.rows);
    this.emulator.resize(size.cols, size.rows);
  }

  onData(listener: (data: string) => void): void {
    this.process.onData(listener);
  }

  onExit(listener: (exitCode: number) => void): void {
    this.process.onExit(({ exitCode }) => listener(exitCode));
  }

  write(data: string): void {
    this.process.write(data);
  }

  kill(): void {
    this.deliberate = true;
    this.process.kill();
  }

  get wasKilled(): boolean {
    return this.deliberate;
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.emulator.dispose();
  }

  get info(): TerminalInfo {
    return {
      id: this.id,
      name: this.options.name,
      shell: this.options.shell,
      cwd: this.options.cwd,
      pid: this.process.pid
    };
  }
}
