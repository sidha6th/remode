import { vi } from 'vitest';

export const outputChannel = {
  appendLine: vi.fn(),
  dispose: vi.fn()
};

export const window = {
  createOutputChannel: vi.fn(() => outputChannel),
  state: { focused: true, active: true },
  onDidChangeWindowState: vi.fn(() => ({ dispose: vi.fn() }))
};

export const configValues: Record<string, unknown> = {};

const configuration = {
  get: vi.fn((key: string, fallback: unknown) =>
    key in configValues ? configValues[key] : fallback
  )
};

export const state: {
  workspaceFolders: Array<{ uri: { fsPath: string } }> | undefined;
  extension: unknown;
} = {
  workspaceFolders: undefined,
  extension: undefined
};

export const fs = {
  readDirectory: vi.fn(),
  readFile: vi.fn()
};

export const createdWatchers: Array<{
  onDidCreate: ReturnType<typeof vi.fn>;
  onDidChange: ReturnType<typeof vi.fn>;
  onDidDelete: ReturnType<typeof vi.fn>;
  dispose: ReturnType<typeof vi.fn>;
}> = [];

export const workspace = {
  getConfiguration: vi.fn(() => configuration),
  get workspaceFolders() {
    return state.workspaceFolders;
  },
  fs,
  createFileSystemWatcher: vi.fn(() => {
    const watcher = {
      onDidCreate: vi.fn(),
      onDidChange: vi.fn(),
      onDidDelete: vi.fn(),
      dispose: vi.fn()
    };
    createdWatchers.push(watcher);
    return watcher;
  })
};

export const extensions = {
  getExtension: vi.fn(() => state.extension)
};

export enum FileType {
  Unknown = 0,
  File = 1,
  Directory = 2,
  SymbolicLink = 64
}

export const Uri = {
  file: (fsPath: string) => ({ fsPath, path: fsPath }),
  joinPath: (base: { fsPath: string }, ...parts: string[]) => {
    const fsPath = [base.fsPath, ...parts].join('/');
    return { fsPath, path: fsPath };
  }
};

export function resetVscodeMock(): void {
  Object.keys(configValues).forEach((key) => delete configValues[key]);
  state.workspaceFolders = undefined;
  state.extension = undefined;
  createdWatchers.length = 0;
}

export class EventEmitter<T> {
  private readonly listeners = new Set<(value: T) => void>();

  readonly event = (listener: (value: T) => void): { dispose(): void } => {
    this.listeners.add(listener);
    return { dispose: () => this.listeners.delete(listener) };
  };

  fire(value: T): void {
    for (const listener of this.listeners) {
      listener(value);
    }
  }

  dispose(): void {
    this.listeners.clear();
  }
}
