import './style.css';
import { HostboundMessage, SERVER_ROLES, SidebarState, UI_MESSAGES, WebviewboundMessage } from '../protocol';
import { TunnelOption } from '../../features/forwarding/types/forwarding.types';
import { el, clear } from './dom';
import { renderRoadmap } from './roadmap.view';

interface VsCodeApi {
  postMessage(message: HostboundMessage): void;
}
declare function acquireVsCodeApi(): VsCodeApi;

const api = acquireVsCodeApi();
const post = (message: HostboundMessage): void => api.postMessage(message);

const root = document.getElementById('app') as HTMLElement;

const serverDot = el('span', { className: 'dot' });
const serverText = el('span', { className: 'server-text' });
const portInput = el('input', { type: 'number', className: 'port-input', min: '1', max: '65535' });
const applyButton = el('button', { className: 'btn', textContent: 'Apply' });
const toggleButton = el('button', { className: 'btn', textContent: 'Start' });
const copyButton = el('button', { className: 'btn icon', textContent: 'Copy URL' });
const hostToggle = el('button', { className: 'btn', textContent: 'Local only' });
const hostHint = el('p', {
  className: 'hint',
  textContent: 'Local only: this machine can connect. Open to LAN: phones on the same Wi-Fi can connect.'
});
const memberHint = el('p', {
  className: 'hint',
  textContent: 'Another window owns the port and serves the phone. This window works through it.'
});
const tunnelSelect = el('select', { className: 'select' });
const roadmapHost = el('div', { className: 'roadmap' });

let current: SidebarState | undefined;

function buildSkeleton(): void {
  clear(root);

  const serverSection = el('section', { className: 'section' }, [
    el('h3', { className: 'section-title', textContent: 'Server' }),
    el('div', { className: 'row status-row' }, [serverDot, serverText]),
    el('div', { className: 'row' }, [
      el('label', { className: 'field-label', textContent: 'Port' }),
      portInput,
      applyButton
    ]),
    el('div', { className: 'row' }, [
      el('label', { className: 'field-label', textContent: 'Network' }),
      hostToggle
    ]),
    hostHint,
    el('div', { className: 'row' }, [toggleButton, copyButton]),
    memberHint,
    el('p', { className: 'hint', textContent: 'Changing the port restarts the server and drops connected clients.' })
  ]);

  const tunnelSection = el('section', { className: 'section' }, [
    el('h3', { className: 'section-title', textContent: 'Remote access' }),
    el('div', { className: 'row' }, [
      el('label', { className: 'field-label', textContent: 'Tunnel' }),
      tunnelSelect
    ]),
    roadmapHost
  ]);

  root.append(serverSection, tunnelSection);

  applyButton.addEventListener('click', () => post({ type: UI_MESSAGES.APPLY_PORT, port: Number(portInput.value) }));
  toggleButton.addEventListener('click', () => post({ type: UI_MESSAGES.TOGGLE_SERVER }));
  hostToggle.addEventListener('click', () => {
    if (current) {
      post({ type: UI_MESSAGES.SET_HOST, open: !current.server.open });
    }
  });
  copyButton.addEventListener('click', () => {
    if (current?.server.role === SERVER_ROLES.HUB) {
      post({ type: UI_MESSAGES.COPY, text: reachableUrl(current) });
    }
  });
  tunnelSelect.addEventListener('change', () => showRoadmap());
}

function wsUrl(host: string, port: number): string {
  return `ws://${host}:${port}`;
}

function reachableUrl(state: SidebarState): string {
  const { open, lanAddress, host, port } = state.server;
  return wsUrl(open && lanAddress ? lanAddress : host, port);
}

function optionByType(type: string): TunnelOption | undefined {
  return current?.options.find((option) => option.type === type);
}

function showRoadmap(): void {
  const option = optionByType(tunnelSelect.value);
  if (option) {
    renderRoadmap(roadmapHost, option, { onOpenLink: (url) => post({ type: UI_MESSAGES.OPEN_LINK, url }) });
  }
}

function serverLabel(state: SidebarState): string {
  const { role, error, hubName } = state.server;
  if (role === SERVER_ROLES.HUB) {
    return reachableUrl(state);
  }
  if (role === SERVER_ROLES.MEMBER) {
    return hubName ? `Member · hub: ${hubName}` : 'Member · connected to hub';
  }
  return role === SERVER_ROLES.ERROR ? `Failed: ${error ?? 'unknown error'}` : 'Stopped';
}

function updateServer(state: SidebarState): void {
  const { role, port, open } = state.server;
  serverDot.classList.toggle('on', role === SERVER_ROLES.HUB);
  serverDot.classList.toggle('member', role === SERVER_ROLES.MEMBER);
  serverDot.classList.toggle('error', role === SERVER_ROLES.ERROR);
  serverText.textContent = serverLabel(state);
  toggleButton.textContent = role === SERVER_ROLES.HUB ? 'Stop' : 'Start';
  toggleButton.hidden = role === SERVER_ROLES.MEMBER;
  copyButton.disabled = role !== SERVER_ROLES.HUB;
  hostToggle.textContent = open ? 'Open to LAN' : 'Local only';
  hostToggle.classList.toggle('on', open);
  hostToggle.hidden = role === SERVER_ROLES.MEMBER;
  hostHint.hidden = role === SERVER_ROLES.MEMBER;
  memberHint.hidden = role !== SERVER_ROLES.MEMBER;
  if (document.activeElement !== portInput) {
    portInput.value = String(port);
  }
}

function updateTunnels(state: SidebarState): void {
  const previous = tunnelSelect.value;
  clear(tunnelSelect);
  for (const option of state.options) {
    tunnelSelect.append(el('option', { value: option.type, textContent: option.label }));
  }
  const hasPrevious = state.options.some((option) => option.type === previous);
  tunnelSelect.value = hasPrevious ? previous : state.options[0]?.type ?? '';
  showRoadmap();
}

function update(state: SidebarState): void {
  current = state;
  updateServer(state);
  updateTunnels(state);
}

window.addEventListener('message', (event: MessageEvent<WebviewboundMessage>) => {
  if (event.data.type === UI_MESSAGES.STATE) {
    update(event.data.state);
  }
});

buildSkeleton();
post({ type: UI_MESSAGES.READY });
