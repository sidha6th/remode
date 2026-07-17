import { SOCKET_STATUS } from '../constants/socket.constants';
import { SOCKET, SocketStatus } from '../constants/socket.constants';

function clock(ts: number): string {
  const date = new Date(ts);
  return [date.getHours(), date.getMinutes(), date.getSeconds()]
    .map((value) => String(value).padStart(2, '0'))
    .join(':');
}

export function retryInfo(status: SocketStatus, attempt: number, nextRetryAt: number | null): string {
  if (status === SOCKET_STATUS.FAILED) {
    return `Stopped after ${SOCKET.MAX_RETRIES} attempts`;
  }
  if (status !== SOCKET_STATUS.RECONNECTING) {
    return '';
  }
  const base = `Reconnecting · attempt ${attempt}/${SOCKET.MAX_RETRIES}`;
  return nextRetryAt === null ? base : `${base} · next try ${clock(nextRetryAt)}`;
}
