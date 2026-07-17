import { InboundMessage } from '../types';

export function parseInbound(raw: string): InboundMessage | undefined {
  try {
    const data = JSON.parse(raw) as Partial<InboundMessage>;
    if (typeof data.channel !== 'string' || typeof data.action !== 'string') {
      return undefined;
    }
    return {
      id: typeof data.id === 'string' ? data.id : '',
      channel: data.channel,
      action: data.action,
      payload: data.payload,
      window: typeof data.window === 'string' ? data.window : undefined
    };
  } catch {
    return undefined;
  }
}
