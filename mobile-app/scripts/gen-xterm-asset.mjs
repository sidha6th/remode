import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (relativePath) => readFileSync(resolve(root, relativePath), 'utf8');

const css = read('node_modules/@xterm/xterm/css/xterm.css');
const xtermJs = read('node_modules/@xterm/xterm/lib/xterm.js');
const fitJs = read('node_modules/@xterm/addon-fit/lib/addon-fit.js');
const webglJs = read('node_modules/@xterm/addon-webgl/lib/addon-webgl.js');
const socketJs = read('node_modules/reconnecting-websocket/dist/reconnecting-websocket-iife.min.js');

const outPath = resolve(root, 'src/features/terminal/webview/xterm-vendor.generated.ts');
mkdirSync(dirname(outPath), { recursive: true });

const contents =
  [
    `export const XTERM_CSS = ${JSON.stringify(css)};`,
    `export const XTERM_JS = ${JSON.stringify(xtermJs)};`,
    `export const XTERM_FIT_JS = ${JSON.stringify(fitJs)};`,
    `export const XTERM_WEBGL_JS = ${JSON.stringify(webglJs)};`,
    `export const SOCKET_JS = ${JSON.stringify(socketJs)};`
  ].join('\n') + '\n';

writeFileSync(outPath, contents);
process.stdout.write(`generated ${outPath} (${contents.length} bytes)\n`);
