import { ITunnelProvider, TunnelRoadmap, TunnelStatus, TunnelType } from '../types/forwarding.types';
import { TUNNEL_LABELS } from '../constants/forwarding.constants';

export class LocalProvider implements ITunnelProvider {
  readonly type: TunnelType = 'local';
  readonly label = TUNNEL_LABELS.local;

  readonly roadmap: TunnelRoadmap = {
    headline: 'No tunnel needed for local testing — the app can reach the server directly:',
    steps: [
      { title: 'Same machine', detail: 'Connect the app to ws://127.0.0.1:<port>.' },
      {
        title: 'Same Wi-Fi (LAN)',
        detail: 'Set mobileBridge.host to 0.0.0.0, reload, then use ws://<this-machine-LAN-IP>:<port>.'
      },
      { title: 'Over the internet', detail: 'Pick a tunnel above (Dev Tunnel, Cloudflare, or Tailscale).' }
    ]
  };

  isAvailable(): Promise<boolean> {
    return Promise.resolve(true);
  }

  statusFor(): TunnelStatus {
    return 'active';
  }
}
