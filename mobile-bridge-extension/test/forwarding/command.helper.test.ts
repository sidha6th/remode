import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EventEmitter } from 'events';
import { isCommandAvailable } from '../../src/features/forwarding/helpers/command.helper';

const hoisted = vi.hoisted(() => ({ spawn: vi.fn() }));

vi.mock('child_process', () => ({ spawn: hoisted.spawn, default: { spawn: hoisted.spawn } }));

const spawnMock = hoisted.spawn;

function probeEmitting(event: 'exit' | 'error', arg: unknown): EventEmitter {
  const emitter = new EventEmitter();
  queueMicrotask(() => emitter.emit(event, arg));
  return emitter;
}

describe('isCommandAvailable', () => {
  beforeEach(() => {
    spawnMock.mockReset();
  });

  it('resolves true when the process exits with code 0', async () => {
    spawnMock.mockReturnValue(probeEmitting('exit', 0) as never);
    await expect(isCommandAvailable('cloudflared')).resolves.toBe(true);
  });

  it('resolves false when the process exits with a non-zero code', async () => {
    spawnMock.mockReturnValue(probeEmitting('exit', 1) as never);
    await expect(isCommandAvailable('cloudflared')).resolves.toBe(false);
  });

  it('resolves false when the process emits an error', async () => {
    spawnMock.mockReturnValue(probeEmitting('error', new Error('ENOENT')) as never);
    await expect(isCommandAvailable('missing-cli')).resolves.toBe(false);
  });

  it('resolves false when spawn throws synchronously', async () => {
    spawnMock.mockImplementation(() => {
      throw new Error('spawn failed');
    });
    await expect(isCommandAvailable('missing-cli')).resolves.toBe(false);
  });

  it('defaults to the --version probe argument', async () => {
    spawnMock.mockReturnValue(probeEmitting('exit', 0) as never);
    await isCommandAvailable('tailscale');
    expect(spawnMock).toHaveBeenCalledWith('tailscale', ['--version']);
  });
});
