import { PATH_SEP } from '../../../common/constants/protocol.constants';

export function absoluteWorkspacePath(workspacePath: string | null, relative: string): string {
  if (!workspacePath) {
    return relative;
  }
  const root = workspacePath.replace(/[/\\]+$/, '');
  return `${root}${PATH_SEP}${relative}`;
}
