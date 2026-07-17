import * as os from 'os';

interface NetworkAddress {
  address: string;
  family: string;
  internal: boolean;
}

const IPV4 = 'IPv4';

export function pickLanAddress(interfaces: Record<string, NetworkAddress[] | undefined>): string | undefined {
  for (const entries of Object.values(interfaces)) {
    for (const entry of entries ?? []) {
      if (entry.family === IPV4 && !entry.internal) {
        return entry.address;
      }
    }
  }
  return undefined;
}

export function lanAddress(): string | undefined {
  return pickLanAddress(os.networkInterfaces());
}
