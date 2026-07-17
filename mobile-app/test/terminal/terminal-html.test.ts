import { buildTerminalHtml } from '../../src/features/terminal/webview/terminal-html';

const config = {
  background: '#0e0e10',
  foreground: '#ededf0',
  cursor: '#4ec9b0',
  selection: '#33445a',
  fontFamily: 'Menlo, monospace',
  fontSize: 13
};

describe('buildTerminalHtml', () => {
  const html = buildTerminalHtml(config);

  it('locks down the page with a CSP that only allows ws connections', () => {
    expect(html).toContain('Content-Security-Policy');
    expect(html).toContain('connect-src ws: wss:');
    expect(html).toContain("default-src 'none'");
  });

  it('mounts the terminal root and inlines xterm, the reconnecting socket, and the bootstrap', () => {
    expect(html).toContain('id="root"');
    expect(html).toContain('FitAddon');
    expect(html).toContain('ReconnectingWebSocket');
    expect(html).toContain('new ReconnectingWebSocket');
    expect(html).toContain('ReactNativeWebView.postMessage');
  });

  it('does not hand-roll a raw WebSocket', () => {
    expect(html).not.toContain('new WebSocket(');
  });

  it('leaves the terminal screen touchable and only hides the viewport scrollbar', () => {
    expect(html).not.toContain('.xterm-screen{pointer-events:none');
    expect(html).toContain('.xterm-viewport::-webkit-scrollbar');
  });

  it('injects the theme configuration', () => {
    expect(html).toContain('window.TERM_THEME');
    expect(html).toContain('"fontSize":13');
    expect(html).toContain('"background":"#0e0e10"');
  });
});
