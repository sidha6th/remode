import { TUNNEL_STATUS } from '../constants/forwarding.constants';

export type TunnelType = 'local' | 'cloudflare' | 'tailscale';

export type TunnelStatus = (typeof TUNNEL_STATUS)[keyof typeof TUNNEL_STATUS];

export interface RoadmapStep {
  title: string;
  detail?: string;
}

export interface TunnelRoadmap {
  headline: string;
  steps: RoadmapStep[];
  docsUrl?: string;
}

export interface ITunnelProvider {
  readonly type: TunnelType;
  readonly label: string;
  readonly roadmap: TunnelRoadmap;
  isAvailable(): Promise<boolean>;
  statusFor(available: boolean): TunnelStatus;
}

export interface TunnelOption {
  type: TunnelType;
  label: string;
  status: TunnelStatus;
  roadmap: TunnelRoadmap;
}
