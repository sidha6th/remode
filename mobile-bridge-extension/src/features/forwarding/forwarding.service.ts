import { BaseService } from '../../common/core';
import { ITunnelProvider, TunnelOption, TunnelType } from './types/forwarding.types';
import { LocalProvider } from './providers/local.provider';
import { CloudflareTunnelProvider } from './providers/cloudflare-tunnel.provider';
import { TailscaleTunnelProvider } from './providers/tailscale-tunnel.provider';

export class ForwardingService extends BaseService {
  private readonly providers = new Map<TunnelType, ITunnelProvider>();

  constructor() {
    super();
    this.add(new LocalProvider());
    this.add(new CloudflareTunnelProvider());
    this.add(new TailscaleTunnelProvider());
  }

  async options(): Promise<TunnelOption[]> {
    const providers = [...this.providers.values()];
    const availabilities = await Promise.all(providers.map((provider) => provider.isAvailable()));
    return providers.map((provider, index) => ({
      type: provider.type,
      label: provider.label,
      status: provider.statusFor(availabilities[index]),
      roadmap: provider.roadmap
    }));
  }

  private add(provider: ITunnelProvider): void {
    this.providers.set(provider.type, provider);
  }
}
