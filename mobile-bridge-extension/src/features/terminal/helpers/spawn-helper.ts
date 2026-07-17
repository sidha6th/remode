import { chmodSync, existsSync, statSync } from 'fs';
import { dirname, join } from 'path';
import * as os from 'os';
import { PLATFORMS } from '../../../common/constants';
import { LoggerService } from '../../../common/services';
import { SPAWN_HELPER } from '../constants/terminal.constants';

export function ensureExecutable(paths: string[]): void {
  for (const filePath of paths) {
    if (!existsSync(filePath)) {
      continue;
    }
    const mode = statSync(filePath).mode;
    if ((mode & SPAWN_HELPER.EXEC_BITS) !== SPAWN_HELPER.EXEC_BITS) {
      chmodSync(filePath, mode | SPAWN_HELPER.EXEC_BITS);
      LoggerService.instance.info(`Marked node-pty spawn-helper executable: ${filePath}`);
    }
  }
}

export function spawnHelperPaths(): string[] {
  const base = dirname(require.resolve('node-pty/package.json'));
  const platform = `${os.platform()}-${os.arch()}`;
  return [
    join(base, 'prebuilds', platform, SPAWN_HELPER.BINARY),
    join(base, 'build', 'Release', SPAWN_HELPER.BINARY)
  ];
}

export function ensureSpawnHelperExecutable(): void {
  if (os.platform() === PLATFORMS.WINDOWS) {
    return;
  }
  try {
    ensureExecutable(spawnHelperPaths());
  } catch (error) {
    LoggerService.instance.warn(`Could not verify node-pty spawn-helper: ${String(error)}`);
  }
}
