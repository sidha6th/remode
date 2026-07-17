import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/features/forwarding/helpers/command.helper', () => ({
  isCommandAvailable: vi.fn()
}));

import { isCommandAvailable } from '../../src/features/forwarding/helpers/command.helper';
import { LocalProvider } from '../../src/features/forwarding/providers/local.provider';
import { CloudflareTunnelProvider } from '../../src/features/forwarding/providers/cloudflare-tunnel.provider';
import { TailscaleTunnelProvider } from '../../src/features/forwarding/providers/tailscale-tunnel.provider';

const availableMock = vi.mocked(isCommandAvailable);

describe('LocalProvider', () => {
  const provider = new LocalProvider();

  it('is always available and active', async () => {
    await expect(provider.isAvailable()).resolves.toBe(true);
    expect(provider.statusFor()).toBe('active');
    expect(provider.type).toBe('local');
  });
});

describe('CloudflareTunnelProvider', () => {
  const provider = new CloudflareTunnelProvider();

  it('probes the cloudflared CLI', async () => {
    availableMock.mockResolvedValueOnce(true);
    await expect(provider.isAvailable()).resolves.toBe(true);
    expect(availableMock).toHaveBeenCalledWith('cloudflared');
  });

  it('maps availability to cli-ready / cli-missing', () => {
    expect(provider.statusFor(true)).toBe('cli-ready');
    expect(provider.statusFor(false)).toBe('cli-missing');
  });
});

describe('TailscaleTunnelProvider', () => {
  const provider = new TailscaleTunnelProvider();

  it('probes the tailscale CLI with the version subcommand', async () => {
    availableMock.mockResolvedValueOnce(false);
    await expect(provider.isAvailable()).resolves.toBe(false);
    expect(availableMock).toHaveBeenCalledWith('tailscale', ['version']);
  });

  it('maps availability to cli-ready / cli-missing', () => {
    expect(provider.statusFor(true)).toBe('cli-ready');
    expect(provider.statusFor(false)).toBe('cli-missing');
  });
});
