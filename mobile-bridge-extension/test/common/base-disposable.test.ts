import { describe, expect, it, vi } from 'vitest';
import { BaseDisposable } from '../../src/common/core/base-disposable';

class Probe extends BaseDisposable {
  add<T extends { dispose(): void }>(d: T): T {
    return this.track(d);
  }
  addFn(fn: () => void): void {
    this.trackFn(fn);
  }
}

describe('BaseDisposable', () => {
  it('returns the tracked disposable from track()', () => {
    const probe = new Probe();
    const d = { dispose: vi.fn() };
    expect(probe.add(d)).toBe(d);
  });

  it('disposes tracked disposables in reverse order (LIFO)', () => {
    const probe = new Probe();
    const order: number[] = [];
    probe.addFn(() => order.push(1));
    probe.addFn(() => order.push(2));
    probe.addFn(() => order.push(3));
    probe.dispose();
    expect(order).toEqual([3, 2, 1]);
  });

  it('continues disposing when a disposable throws', () => {
    const probe = new Probe();
    const after = vi.fn();
    probe.addFn(() => after());
    probe.addFn(() => {
      throw new Error('boom');
    });
    expect(() => probe.dispose()).not.toThrow();
    expect(after).toHaveBeenCalledOnce();
  });

  it('is idempotent — a second dispose does nothing', () => {
    const probe = new Probe();
    const fn = vi.fn();
    probe.addFn(fn);
    probe.dispose();
    probe.dispose();
    expect(fn).toHaveBeenCalledOnce();
  });
});
