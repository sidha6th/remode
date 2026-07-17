import { ITunnelProvider, TunnelRoadmap, TunnelStatus, TunnelType } from '../types/forwarding.types';
import { TUNNEL_COMMANDS, TUNNEL_DOCS, TUNNEL_LABELS } from '../constants/forwarding.constants';
import { isCommandAvailable } from '../helpers';

export class CloudflareTunnelProvider implements ITunnelProvider {
  readonly type: TunnelType = 'cloudflare';
  readonly label = TUNNEL_LABELS.cloudflare;

  readonly roadmap: TunnelRoadmap = {
    headline:
      'Cloudflare Tunnel can expose the port over a public URL. Automated integration is planned; for now set it up manually:',
    steps: [
      { title: 'Install cloudflared', detail: 'brew install cloudflared' },
      { title: 'Start a quick tunnel', detail: 'cloudflared tunnel --url http://localhost:<port>' },
      { title: 'Connect the app', detail: 'Copy the printed trycloudflare URL and connect using wss://.' }
    ],
    docsUrl: TUNNEL_DOCS.CLOUDFLARE
  };

  isAvailable(): Promise<boolean> {
    return isCommandAvailable(TUNNEL_COMMANDS.CLOUDFLARE);
  }

  statusFor(available: boolean): TunnelStatus {
    return available ? 'cli-ready' : 'cli-missing';
  }
}
