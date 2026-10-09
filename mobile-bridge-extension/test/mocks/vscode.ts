import { vi } from 'vitest';

export const outputChannel = {
  appendLine: vi.fn(),
  dispose: vi.fn()
};

export const window = {
  createOutputChannel: vi.fn(() => outputChannel),
  state: { focused: true, active: true },
  onDidChangeWindowState: vi.fn(() => ({ dispose: vi.fn() })),
  showTextDocument: vi.fn(),
  tabGroups: {
    get all() {
      return state.tabGroups;
    },
    close: vi.fn(),
    onDidChangeTabs: vi.fn(() => ({ dispose: vi.fn() }))
  }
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
  tabGroups: Array<{ tabs: Array<{ input: unknown; isActive: boolean }> }>;
  documents: Array<{ uri: { fsPath: string }; isDirty: boolean }>;
} = {
  workspaceFolders: undefined,
  extension: undefined,
  tabGroups: [],
  documents: []
};

export const fs = {
  readDirectory: vi.fn(),
  readFile: vi.fn(),
  writeFile: vi.fn()
};

export const createdWatchers: Array<{
  onDidCreate: ReturnType<typeof vi.fn>;
  onDidChange: ReturnType<typeof vi.fn>;
  onDidDelete: ReturnType<typeof vi.fn>;
  dispose: ReturnType<typeof vi.fn>;
}> = [];

export const workspace = {
  getConfiguration: vi.fn(() => configuration),
  asRelativePath: vi.fn((target: string) => target),
  get workspaceFolders() {
    return state.workspaceFolders;
  },
  get textDocuments() {
    return state.documents;
  },
  openTextDocument: vi.fn(),
  applyEdit: vi.fn(),
  onDidSaveTextDocument: vi.fn(() => ({ dispose: vi.fn() })),
  onDidChangeTextDocument: vi.fn(() => ({ dispose: vi.fn() })),
  onDidCloseTextDocument: vi.fn(() => ({ dispose: vi.fn() })),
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

export const commands = {
  executeCommand: vi.fn()
};

export const env = {
  appRoot: '/vscode/app'
};

export enum FileType {
  Unknown = 0,
  File = 1,
  Directory = 2,
  SymbolicLink = 64
}

export enum CompletionItemKind {
  Text = 0,
  Method = 1,
  Function = 2,
  Constructor = 3,
  Field = 4,
  Variable = 5,
  Class = 6,
  Interface = 7,
  Module = 8,
  Property = 9,
  Enum = 12,
  Keyword = 13,
  Constant = 20,
  Struct = 21,
  EnumMember = 19,
  TypeParameter = 24
}

export const Uri = {
  file: (fsPath: string) => ({ fsPath, path: fsPath }),
  joinPath: (base: { fsPath: string }, ...parts: string[]) => {
    const fsPath = [base.fsPath, ...parts].join('/');
    return { fsPath, path: fsPath };
  }
};

export class TabInputText {
  constructor(public readonly uri: { fsPath: string }) {}
}

export class Position {
  constructor(
    public readonly line: number,
    public readonly character: number
  ) {}
}

export class Range {
  constructor(
    public readonly start: unknown,
    public readonly end: unknown
  ) {}
}

export class WorkspaceEdit {
  readonly edits: Array<{ uri: unknown; range?: unknown; newText?: string; edits?: unknown }> = [];
  replace(uri: unknown, range: unknown, newText: string): void {
    this.edits.push({ uri, range, newText });
  }
  set(uri: unknown, edits: unknown): void {
    this.edits.push({ uri, edits });
  }
}

export function resetVscodeMock(): void {
  Object.keys(configValues).forEach((key) => delete configValues[key]);
  state.workspaceFolders = undefined;
  state.extension = undefined;
  state.tabGroups = [];
  state.documents = [];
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
