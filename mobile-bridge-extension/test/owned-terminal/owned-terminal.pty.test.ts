import { describe, expect, it, vi } from 'vitest';
import { OwnedTerminalPty } from '../../src/features/owned-terminal/owned-terminal.pty';
import { TerminalSessionHandle } from '../../src/features/terminal/types/terminal.types';

function fakeSession(overrides: Partial<TerminalSessionHandle> = {}) {
  let exit: ((code: number) => void) | undefined;
  const session = {
    id: 't1',
    wasKilled: false,
    snapshot: () => Promise.resolve(''),
    onData: vi.fn(),
    onExit: (listener: (code: number) => void) => {
      exit = listener;
    },
    write: vi.fn(),
    resize: vi.fn(),
    kill: vi.fn(),
    info: { id: 't1', name: 'zsh', shell: '/bin/zsh', cwd: '/w', pid: 1 },
    ...overrides
  } as unknown as TerminalSessionHandle;
  return { session, fireExit: (code: number) => exit?.(code) };
}

function closeCodes(pty: OwnedTerminalPty): Array<number | void> {
  const seen: Array<number | void> = [];
  pty.onDidClose((code) => seen.push(code));
  return seen;
}

describe('OwnedTerminalPty close reporting', () => {
  it('closes QUIETLY when the terminal was killed deliberately', () => {
    const { session, fireExit } = fakeSession({ wasKilled: true });
    const pty = new OwnedTerminalPty(session);
    const seen = closeCodes(pty);
    pty.open();

    fireExit(1);

    expect(seen).toEqual([undefined]);
  });

  it('reports a real non-zero exit the shell produced on its own', () => {
    const { session, fireExit } = fakeSession({ wasKilled: false });
    const pty = new OwnedTerminalPty(session);
    const seen = closeCodes(pty);
    pty.open();

    fireExit(1);

    expect(seen).toEqual([1]);
  });

  it('reports a clean exit as 0', () => {
    const { session, fireExit } = fakeSession({ wasKilled: false });
    const pty = new OwnedTerminalPty(session);
    const seen = closeCodes(pty);
    pty.open();

    fireExit(0);

    expect(seen).toEqual([0]);
  });
});

describe('OwnedTerminalPty panel-size ownership', () => {
  it('resizes the pty to the panel size VS Code reports', () => {
    const { session } = fakeSession();
    const pty = new OwnedTerminalPty(session);

    pty.setDimensions({ columns: 120, rows: 40 });

    expect(session.resize).toHaveBeenCalledWith({ cols: 120, rows: 40 });
  });

  it('restores the last panel size so the machine reclaims its width after the phone shrank the pty', () => {
    const { session } = fakeSession();
    const pty = new OwnedTerminalPty(session);
    pty.setDimensions({ columns: 120, rows: 40 });
    (session.resize as ReturnType<typeof vi.fn>).mockClear();

    pty.restorePanelSize();

    expect(session.resize).toHaveBeenCalledWith({ cols: 120, rows: 40 });
  });

  it('does nothing on restore before any panel size is known', () => {
    const { session } = fakeSession();
    const pty = new OwnedTerminalPty(session);

    pty.restorePanelSize();

    expect(session.resize).not.toHaveBeenCalled();
  });

  it('reclaims the panel size when the machine types, then writes the input', () => {
    const { session } = fakeSession();
    const pty = new OwnedTerminalPty(session);
    pty.setDimensions({ columns: 120, rows: 40 });
    (session.resize as ReturnType<typeof vi.fn>).mockClear();

    pty.handleInput('a');

    expect(session.resize).toHaveBeenCalledWith({ cols: 120, rows: 40 });
    expect(session.write).toHaveBeenCalledWith('a');
  });
});
