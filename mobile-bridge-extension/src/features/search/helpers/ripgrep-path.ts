import * as path from 'path';
import { PLATFORMS, RIPGREP_BINARY, RIPGREP_DIRS } from '../constants/search.constants';

export function ripgrepCandidates(appRoot: string, platform: string, arch: string): string[] {
  const bin = platform === PLATFORMS.WINDOWS ? RIPGREP_BINARY.WINDOWS : RIPGREP_BINARY.UNIX;
  const platformArch = `${platform}-${arch}`;
  const { UNPACKED, PACKED, PLAIN, UNIVERSAL, BIN } = RIPGREP_DIRS;
  return [
    path.join(appRoot, UNPACKED, UNIVERSAL, BIN, platformArch, bin),
    path.join(appRoot, UNPACKED, PLAIN, BIN, bin),
    path.join(appRoot, PACKED, UNIVERSAL, BIN, platformArch, bin),
    path.join(appRoot, PACKED, PLAIN, BIN, bin)
  ];
}

export function resolveRipgrep(
  appRoot: string,
  platform: string,
  arch: string,
  exists: (candidate: string) => boolean
): string | undefined {
  return ripgrepCandidates(appRoot, platform, arch).find(exists);
}
