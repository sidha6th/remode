import { spawn } from 'child_process';

export function isCommandAvailable(command: string, args: string[] = ['--version']): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const probe = spawn(command, args);
      probe.on('error', () => resolve(false));
      probe.on('exit', (code) => resolve(code === 0));
    } catch {
      resolve(false);
    }
  });
}
