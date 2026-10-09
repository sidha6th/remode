import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const entry = resolve(root, 'src/features/source-control/webview/diff-vendor-entry.mjs');
const bundlePath = resolve(root, 'node_modules/.cache/diff-vendor.bundle.js');
const outPath = resolve(root, 'src/features/source-control/webview/diff-vendor.generated.ts');

mkdirSync(dirname(bundlePath), { recursive: true });

await build({
  entryPoints: [entry],
  bundle: true,
  format: 'iife',
  minify: true,
  target: ['safari15', 'chrome90'],
  outfile: bundlePath,
  legalComments: 'none'
});

const vendorJs = readFileSync(bundlePath, 'utf8');
rmSync(bundlePath, { force: true });

mkdirSync(dirname(outPath), { recursive: true });
const contents = `export const DIFF_VENDOR_JS = ${JSON.stringify(vendorJs)};\n`;
writeFileSync(outPath, contents);

process.stdout.write(`generated ${outPath} (${vendorJs.length} bytes of vendor js)\n`);
