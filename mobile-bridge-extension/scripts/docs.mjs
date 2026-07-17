import { readFileSync, writeFileSync } from 'fs';
import { readdirSync, statSync } from 'fs';
import { join, relative } from 'path';

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const MANIFEST = join(ROOT, 'manifest.json');
const SRC = join(ROOT, 'src');
const CODE = ['.ts', '.tsx'];
const EXPORT_RE =
  /^export\s+(?:declare\s+)?(?:abstract\s+)?(?:const|let|var|function|class|interface|type|enum)\s+([A-Za-z0-9_]+)/gm;

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    return CODE.some((ext) => full.endsWith(ext)) && !full.includes('generated') ? [full] : [];
  });
}

function exportsOf(text) {
  return [...new Set([...text.matchAll(EXPORT_RE)].map((m) => m[1]))].sort();
}

const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));
const files = walk(SRC).map((f) => relative(ROOT, f)).sort();
const listed = new Set(Object.keys(manifest.files));

const undocumented = files.filter((f) => !listed.has(f));
const stale = [...listed].filter((f) => !files.includes(f));
const noPurpose = [...listed].filter((f) => !manifest.files[f].purpose);

const drift = [];
for (const rel of files) {
  const entry = manifest.files[rel];
  if (!entry) continue;
  const text = readFileSync(join(ROOT, rel), 'utf8');
  const lines = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
  const ex = exportsOf(text);
  if (entry.lines !== lines || JSON.stringify(entry.exports ?? []) !== JSON.stringify(ex)) {
    drift.push(rel);
    if (process.argv.includes('--sync')) {
      entry.lines = lines;
      if (ex.length) entry.exports = ex;
      else delete entry.exports;
    }
  }
}

if (process.argv.includes('--sync')) {
  for (const rel of stale) delete manifest.files[rel];
  for (const rel of undocumented) manifest.files[rel] = { purpose: '', lines: 0 };
  const ordered = { ...manifest, files: Object.fromEntries(Object.keys(manifest.files).sort().map((k) => [k, manifest.files[k]])) };
  writeFileSync(MANIFEST, JSON.stringify(ordered, null, 2) + '\n');
  console.log(`docs:sync — synced ${drift.length} entries, removed ${stale.length}, added ${undocumented.length}`);
  if (undocumented.length) {
    console.log('WRITE A PURPOSE for:\n  ' + undocumented.join('\n  '));
    process.exit(1);
  }
  process.exit(0);
}

const problems = [
  ['undocumented files (no manifest entry)', undocumented],
  ['stale entries (file deleted)', stale],
  ['entries with no purpose', noPurpose],
  ['drifted exports/lines (run npm run docs:sync)', drift]
].filter(([, list]) => list.length);

if (!problems.length) {
  console.log(`docs:check — OK (${files.length} files documented, manifest matches source)`);
  process.exit(0);
}
for (const [label, list] of problems) console.error(`docs:check FAILED — ${label}:\n  ${list.join('\n  ')}`);
process.exit(1);
