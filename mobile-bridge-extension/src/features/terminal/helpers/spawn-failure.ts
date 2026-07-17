import { PERMANENT_SPAWN_ERRORS } from '../../../common/constants';

export function isRetryableSpawnFailure(error: unknown): boolean {
  const code = (error as NodeJS.ErrnoException | undefined)?.code;
  return code === undefined || !PERMANENT_SPAWN_ERRORS.includes(code);
}
