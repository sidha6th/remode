import { TUNNEL_STATUS } from '../../features/forwarding/constants/forwarding.constants';
import { TunnelOption } from '../../features/forwarding/types/forwarding.types';
import { el, clear } from './dom';

export interface RoadmapCallbacks {
  onOpenLink(url: string): void;
}

function badge(option: TunnelOption): HTMLElement {
  switch (option.status) {
    case TUNNEL_STATUS.ACTIVE:
      return el('span', { className: 'badge badge-ok', textContent: 'Active' });
    case TUNNEL_STATUS.CLI_READY:
      return el('span', { className: 'badge badge-ok', textContent: 'CLI detected' });
    case TUNNEL_STATUS.CLI_MISSING:
      return el('span', { className: 'badge badge-muted', textContent: 'CLI not found' });
  }
}

export function renderRoadmap(
  host: HTMLElement,
  option: TunnelOption,
  callbacks: RoadmapCallbacks
): void {
  clear(host);

  host.append(
    el('div', { className: 'roadmap-head' }, [
      el('span', { className: 'roadmap-title', textContent: option.label }),
      badge(option)
    ]),
    el('p', { className: 'roadmap-headline', textContent: option.roadmap.headline })
  );

  const list = el('ol', { className: 'roadmap-steps' });
  for (const step of option.roadmap.steps) {
    const item = el('li', {}, [el('span', { className: 'step-title', textContent: step.title })]);
    if (step.detail) {
      item.append(el('code', { className: 'step-detail', textContent: step.detail }));
    }
    list.append(item);
  }
  host.append(list);

  if (option.roadmap.docsUrl) {
    const url = option.roadmap.docsUrl;
    const link = el('button', { className: 'link', textContent: 'Open documentation' });
    link.addEventListener('click', () => callbacks.onOpenLink(url));
    host.append(link);
  }
}
