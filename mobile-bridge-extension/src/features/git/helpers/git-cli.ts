import { spawn } from 'child_process';

export function runGit(gitPath: string, cwd: string, args: string[], stdin?: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(gitPath, args, { cwd });
    let out = '';
    let err = '';
    child.stdout.on('data', (chunk) => {
      out += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      err += chunk.toString();
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) {
        resolve(out);
      } else {
        reject(new Error(err.trim() || `git ${args[0]} exited with ${code}`));
      }
    });
    if (stdin !== undefined) {
      child.stdin.end(stdin);
    }
  });
}
