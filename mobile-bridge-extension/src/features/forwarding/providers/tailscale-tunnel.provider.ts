import { ITunnelProvider, TunnelRoadmap, TunnelStatus, TunnelType } from '../types/forwarding.types';
import { TUNNEL_COMMANDS, TUNNEL_DOCS, TUNNEL_LABELS } from '../constants/forwarding.constants';
import { isCommandAvailable } from '../helpers';

export class TailscaleTunnelProvider implements ITunnelProvider {
  readonly type: TunnelType = 'tailscale';
  readonly label = TUNNEL_LABELS.tailscale;

  readonly roadmap: TunnelRoadmap = {
    headline:
      'Tailscale puts your phone and this machine on one private network — no public exposure. Automated integration is planned; for now set it up manually:',
    steps: [
      { title: 'Install Tailscale', detail: 'On this machine and on the phone.' },
      { title: 'Sign in on both', detail: 'tailscale up (same account on each device).' },
      { title: 'Connect the app', detail: 'Point the app at ws://<this-machine-tailscale-ip>:<port>.' }
    ],
    docsUrl: TUNNEL_DOCS.TAILSCALE
  };

  isAvailable(): Promise<boolean> {
    return isCommandAvailable(TUNNEL_COMMANDS.TAILSCALE, ['version']);
  }

  statusFor(available: boolean): TunnelStatus {
    return available ? 'cli-ready' : 'cli-missing';
  }
}
