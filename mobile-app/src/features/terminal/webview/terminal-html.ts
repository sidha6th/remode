import { XTERM_CSS, XTERM_JS, XTERM_FIT_JS, XTERM_WEBGL_JS, SOCKET_JS } from './xterm-vendor.generated';
import { BOOTSTRAP_JS } from './terminal-bootstrap';
import { TerminalHtmlConfig } from '../types/terminal.types';

const CSP =
  "default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src ws: wss:;";

function themeScript(config: TerminalHtmlConfig): string {
  return `window.TERM_THEME = ${JSON.stringify({
    fontFamily: config.fontFamily,
    fontSize: config.fontSize,
    colors: {
      background: config.background,
      foreground: config.foreground,
      cursor: config.cursor,
      selectionBackground: config.selection
    }
  })};`;
}

export function buildTerminalHtml(config: TerminalHtmlConfig): string {
  const pageStyle =
    `html,body,#root{height:100%;margin:0;background:${config.background};}` +
    '#root{box-sizing:border-box;padding:6px;touch-action:none;}' +
    '.xterm-viewport{scrollbar-width:none;}' +
    '.xterm-viewport::-webkit-scrollbar{width:0;height:0;display:none;}';
  return [
    '<!doctype html><html><head><meta charset="utf-8" />',
    `<meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
    '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />',
    `<style>${XTERM_CSS}</style>`,
    `<style>${pageStyle}</style>`,
    '</head><body><div id="root"></div>',
    `<script>${XTERM_JS}</script>`,
    `<script>${XTERM_FIT_JS}</script>`,
    `<script>${XTERM_WEBGL_JS}</script>`,
    `<script>${SOCKET_JS}</script>`,
    `<script>${themeScript(config)}</script>`,
    `<script>${BOOTSTRAP_JS}</script>`,
    '</body></html>'
  ].join('');
}
