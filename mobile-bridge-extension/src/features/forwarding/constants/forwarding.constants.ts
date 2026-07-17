export const TUNNEL_STATUS = {
  ACTIVE: 'active',
  CLI_READY: 'cli-ready',
  CLI_MISSING: 'cli-missing'
} as const;

import { TunnelType } from '../types/forwarding.types';

export const TUNNEL_LABELS: Record<TunnelType, string> = {
  local: 'Local (this machine)',
  cloudflare: 'Cloudflare Tunnel',
  tailscale: 'Tailscale'
};

export const TUNNEL_COMMANDS = {
  CLOUDFLARE: 'cloudflared',
  TAILSCALE: 'tailscale'
} as const;

export const TUNNEL_DOCS = {
  CLOUDFLARE: 'https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/',
  TAILSCALE: 'https://tailscale.com/kb/1080/cli/'
} as const;
