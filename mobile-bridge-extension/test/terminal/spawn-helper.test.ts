import { beforeEach, describe, expect, it, vi } from 'vitest';

const hoisted = vi.hoisted(() => ({
  existsSync: vi.fn(),
  statSync: vi.fn(),
  chmodSync: vi.fn()
}));

vi.mock('fs', () => ({
  existsSync: hoisted.existsSync,
  statSync: hoisted.statSync,
  chmodSync: hoisted.chmodSync,
  default: hoisted
}));

import { ensureExecutable } from '../../src/features/terminal/helpers/spawn-helper';

describe('ensureExecutable', () => {
  beforeEach(() => {
    hoisted.existsSync.mockReset();
    hoisted.statSync.mockReset();
    hoisted.chmodSync.mockReset();
  });

  it('adds the executable bits to a present non-executable file', () => {
    hoisted.existsSync.mockReturnValue(true);
    hoisted.statSync.mockReturnValue({ mode: 0o644 });

    ensureExecutable(['/pkg/spawn-helper']);

    expect(hoisted.chmodSync).toHaveBeenCalledWith('/pkg/spawn-helper', 0o755);
  });

  it('leaves an already-executable file untouched', () => {
    hoisted.existsSync.mockReturnValue(true);
    hoisted.statSync.mockReturnValue({ mode: 0o755 });

    ensureExecutable(['/pkg/spawn-helper']);

    expect(hoisted.chmodSync).not.toHaveBeenCalled();
  });

  it('skips paths that do not exist', () => {
    hoisted.existsSync.mockReturnValue(false);

    ensureExecutable(['/pkg/missing']);

    expect(hoisted.statSync).not.toHaveBeenCalled();
    expect(hoisted.chmodSync).not.toHaveBeenCalled();
  });
});
