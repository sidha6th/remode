import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/features/forwarding/helpers/command.helper', () => ({
  isCommandAvailable: vi.fn((command: string) => Promise.resolve(command === 'cloudflared'))
}));

import { ForwardingService } from '../../src/features/forwarding/forwarding.service';

describe('ForwardingService.options', () => {
  it('returns local, cloudflare and tailscale in order', async () => {
    const options = await new ForwardingService().options();
    expect(options.map((o) => o.type)).toEqual(['local', 'cloudflare', 'tailscale']);
  });

  it('marks local as active and reflects CLI availability for tunnels', async () => {
    const options = await new ForwardingService().options();
    const byType = Object.fromEntries(options.map((o) => [o.type, o.status]));
    expect(byType).toEqual({ local: 'active', cloudflare: 'cli-ready', tailscale: 'cli-missing' });
  });

  it('carries each provider label and roadmap through', async () => {
    const options = await new ForwardingService().options();
    const cloudflare = options.find((o) => o.type === 'cloudflare');
    expect(cloudflare?.label).toBe('Cloudflare Tunnel');
    expect(cloudflare?.roadmap.steps.length).toBeGreaterThan(0);
    expect(cloudflare?.roadmap.docsUrl).toContain('cloudflare');
  });
});
