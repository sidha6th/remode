import { beforeEach, describe, expect, it, vi } from 'vitest';

interface FakePty {
  pid: number;
  exitCb?: (e: { exitCode: number }) => void;
  onData: ReturnType<typeof vi.fn>;
  onExit: ReturnType<typeof vi.fn>;
  write: ReturnType<typeof vi.fn>;
  resize: ReturnType<typeof vi.fn>;
  kill: ReturnType<typeof vi.fn>;
}

const spawned: FakePty[] = [];

vi.mock('node-pty', () => ({
  spawn: vi.fn(() => {
    const fake: FakePty = {
      pid: 1000 + spawned.length,
      onData: vi.fn(),
      onExit: vi.fn((cb: (e: { exitCode: number }) => void) => {
        fake.exitCb = cb;
      }),
      write: vi.fn(),
      resize: vi.fn(),
      kill: vi.fn()
    };
    spawned.push(fake);
    return fake;
  })
}));

const emulators: Array<{ dispose: ReturnType<typeof vi.fn> }> = [];

vi.mock('@xterm/headless', () => ({
  Terminal: vi.fn(() => {
    const emulator = {
      cols: 80,
      rows: 24,
      loadAddon: vi.fn(),
      write: vi.fn((_data: string, cb?: () => void) => cb?.()),
      resize: vi.fn(),
      dispose: vi.fn()
    };
    emulators.push(emulator);
    return emulator;
  })
}));

vi.mock('@xterm/addon-serialize', () => ({
  SerializeAddon: vi.fn(() => ({ serialize: () => '' }))
}));

import { TerminalService } from '../../src/features/terminal/terminal.service';
import { TerminalSessionOptions } from '../../src/features/terminal/types/terminal.types';

function options(name = 'shell'): TerminalSessionOptions {
  return { shell: '/bin/bash', cwd: '/work', cols: 80, rows: 24, name };
}

describe('TerminalService', () => {
  beforeEach(() => {
    spawned.length = 0;
    emulators.length = 0;
  });

  it('disposes the session emulator when a terminal is killed (no leak)', () => {
    const service = new TerminalService();
    service.create(options());

    service.kill(service.list()[0].id);

    expect(emulators[0].dispose).toHaveBeenCalledOnce();
  });

  it('disposes the session emulator when the pty exits on its own', () => {
    const service = new TerminalService();
    const session = service.create(options());

    spawned[0].exitCb?.({ exitCode: 0 });

    expect(emulators[0].dispose).toHaveBeenCalledOnce();
    expect(service.get(session.id)).toBeUndefined();
  });

  it('disposes every session emulator when the service is disposed', () => {
    const service = new TerminalService();
    service.create(options('a'));
    service.create(options('b'));

    service.dispose();

    expect(emulators).toHaveLength(2);
    for (const emulator of emulators) {
      expect(emulator.dispose).toHaveBeenCalledOnce();
    }
  });

  it('dispose is idempotent — kill then exit does not double-dispose', () => {
    const service = new TerminalService();
    service.create(options());

    service.kill(service.list()[0].id);
    spawned[0].exitCb?.({ exitCode: 0 });

    expect(emulators[0].dispose).toHaveBeenCalledOnce();
  });

  it('creates and stores a session, exposing it via get and list', () => {
    const service = new TerminalService();
    const session = service.create(options('build'));

    expect(service.get(session.id)).toBe(session);
    expect(service.list()).toEqual([
      { id: session.id, name: 'build', shell: '/bin/bash', cwd: '/work', pid: 1000 }
    ]);
  });

  it('kills a known session and removes it, returning true', () => {
    const service = new TerminalService();
    const session = service.create(options());

    expect(service.kill(session.id)).toBe(true);
    expect(spawned[0].kill).toHaveBeenCalledOnce();
    expect(service.get(session.id)).toBeUndefined();
  });

  it('returns false when killing an unknown session', () => {
    expect(new TerminalService().kill('term_missing')).toBe(false);
  });

  it('remove drops the session without killing the pty', () => {
    const service = new TerminalService();
    const session = service.create(options());
    service.remove(session.id);
    expect(service.get(session.id)).toBeUndefined();
    expect(spawned[0].kill).not.toHaveBeenCalled();
  });

  it('dispose kills every live session', () => {
    const service = new TerminalService();
    service.create(options('a'));
    service.create(options('b'));
    service.dispose();
    expect(spawned.map((p) => p.kill.mock.calls.length)).toEqual([1, 1]);
    expect(service.list()).toEqual([]);
  });
});
