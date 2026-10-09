import { EventEmitter } from 'events';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('fs', () => ({ existsSync: () => true, default: { existsSync: () => true } }));
import { resolveRipgrep, ripgrepCandidates } from '../../src/features/search/helpers/ripgrep-path';
import { buildRgArgs } from '../../src/features/search/helpers/rg-args';
import { matchFrom, parseRgEvent } from '../../src/features/search/helpers/rg-parse';
import { SearchService } from '../../src/features/search/search.service';
import { SearchController } from '../../src/features/search/search.controller';
import { IBroadcaster, IClientSession, OutboundMessage } from '../../src/common/types';
import { state, resetVscodeMock } from '../mocks/vscode';

describe('resolveRipgrep — finds VS Code’s own bundled rg', () => {
  it('lists the known locations, universal (platform-arch) first, and picks the first that exists', () => {
    const candidates = ripgrepCandidates('/app', 'darwin', 'arm64');
    expect(candidates[0]).toContain('@vscode/ripgrep-universal/bin/darwin-arm64/rg');
    expect(candidates.some((c) => c.endsWith('@vscode/ripgrep/bin/rg'))).toBe(true);
    const resolved = resolveRipgrep('/app', 'darwin', 'arm64', (p) => p === candidates[2]);
    expect(resolved).toBe(candidates[2]);
    expect(resolveRipgrep('/app', 'darwin', 'arm64', () => false)).toBeUndefined();
  });

  it('uses rg.exe on Windows and the win32-x64 platform dir', () => {
    const first = ripgrepCandidates('/app', 'win32', 'x64')[0];
    expect(first).toContain('win32-x64');
    expect(first.endsWith('rg.exe')).toBe(true);
  });
});

describe('buildRgArgs — VS Code’s Search options mapped to ripgrep flags', () => {
  it('defaults to --smart-case + literal (--fixed-strings), pattern behind -e', () => {
    expect(buildRgArgs({ query: 'foo(' })).toEqual(['--json', '--smart-case', '--fixed-strings', '-e', 'foo(', '.']);
  });

  it('match-case uses --case-sensitive instead of smart-case', () => {
    expect(buildRgArgs({ query: 'Foo', caseSensitive: true })).toContain('--case-sensitive');
    expect(buildRgArgs({ query: 'Foo', caseSensitive: true })).not.toContain('--smart-case');
  });

  it('whole-word adds --word-regexp; regex drops --fixed-strings', () => {
    const args = buildRgArgs({ query: 'foo', wholeWord: true, regex: true });
    expect(args).toContain('--word-regexp');
    expect(args).not.toContain('--fixed-strings');
  });
});

describe('rg --json parsing — the exact events VS Code parses', () => {
  it('reads a match into path + 1-based line + line text (newline stripped) + char ranges', () => {
    const event = parseRgEvent(
      JSON.stringify({
        type: 'match',
        data: {
          path: { text: 'src/a.ts' },
          lines: { text: 'export class GitService {\n' },
          line_number: 38,
          submatches: [{ match: { text: 'GitService' }, start: 13, end: 23 }]
        }
      })
    );
    expect(event?.type).toBe('match');
    const result = matchFrom(event!.data);
    expect(result).toEqual({
      path: 'src/a.ts',
      match: { line: 38, text: 'export class GitService {', ranges: [{ start: 13, end: 23 }] }
    });
  });

  it('converts ripgrep BYTE offsets to CHARACTER offsets past a multibyte prefix', () => {
    const text = 'café = value';
    const bytePrefix = Buffer.from('café = ', 'utf8').length;
    const event = parseRgEvent(
      JSON.stringify({
        type: 'match',
        data: {
          path: { text: 'x.ts' },
          lines: { text: text + '\n' },
          line_number: 1,
          submatches: [{ match: { text: 'value' }, start: bytePrefix, end: bytePrefix + 5 }]
        }
      })
    );
    const result = matchFrom(event!.data);
    expect(result?.match.text.slice(result!.match.ranges[0].start, result!.match.ranges[0].end)).toBe('value');
  });

  it('ignores blank lines and garbled JSON (partial stream lines)', () => {
    expect(parseRgEvent('')).toBeUndefined();
    expect(parseRgEvent('{"type":"match"')).toBeUndefined();
  });

  it('skips a match with no decoded text (an invalid-UTF-8 line rg emits as bytes)', () => {
    expect(matchFrom({ path: { text: 'x' }, lines: {}, line_number: 1, submatches: [] })).toBeUndefined();
  });

  it('shows clean workspace-relative paths — strips ripgrep’s ./ prefix and normalises separators', () => {
    const posix = matchFrom({ path: { text: './src/a.ts' }, lines: { text: 'x\n' }, line_number: 1, submatches: [] });
    expect(posix?.path).toBe('src/a.ts');
    const windows = matchFrom({ path: { text: '.\\src\\a.ts' }, lines: { text: 'x\n' }, line_number: 1, submatches: [] });
    expect(windows?.path).toBe('src/a.ts');
  });
});

function fakeChild() {
  const child = new EventEmitter() as EventEmitter & {
    stdout: EventEmitter;
    stderr: EventEmitter;
    kill: () => void;
    killed: boolean;
  };
  child.stdout = new EventEmitter();
  child.stderr = new EventEmitter();
  child.killed = false;
  child.kill = () => {
    child.killed = true;
  };
  return child;
}

const matchLine = (path: string, line: number, text: string, start: number, end: number) =>
  JSON.stringify({ type: 'match', data: { path: { text: path }, lines: { text: text + '\n' }, line_number: line, submatches: [{ match: { text: text.slice(start, end) }, start, end }] }}) + '\n';

describe('SearchService — spawns rg, groups results by file, caps, cancels', () => {
  beforeEach(() => {
    resetVscodeMock();
    state.workspaceFolders = [{ uri: { fsPath: '/repo' } }];
  });

  function serviceWith(children: ReturnType<typeof fakeChild>[]) {
    let i = 0;
    const spawnFn = vi.fn(() => children[i++]) as never;
    return new SearchService(spawnFn);
  }

  it('returns nothing for an empty query without spawning', async () => {
    const spawnFn = vi.fn();
    const service = new SearchService(spawnFn as never);
    expect(await service.search({ query: '' })).toEqual({ query: '', files: [], total: 0, fileCount: 0, capped: false });
    expect(spawnFn).not.toHaveBeenCalled();
  });

  it('errors (not throws) when no folder is open', async () => {
    state.workspaceFolders = undefined;
    const service = new SearchService(vi.fn() as never);
    expect((await service.search({ query: 'x' })).error).toMatch(/no folder/);
  });

  it('groups matches by file with totals when rg finishes', async () => {
    const child = fakeChild();
    const service = serviceWith([child]);
    const promise = service.search({ query: 'foo' });
    child.stdout.emit('data', matchLine('a.ts', 1, 'foo one', 0, 3) + matchLine('a.ts', 2, 'foo two', 0, 3));
    child.stdout.emit('data', matchLine('b.ts', 9, 'a foo here', 2, 5));
    child.emit('close', 0);
    const payload = await promise;
    expect(payload.total).toBe(3);
    expect(payload.fileCount).toBe(2);
    expect(payload.files.find((f) => f.path === 'a.ts')?.matches).toHaveLength(2);
    expect(payload.files.find((f) => f.path === 'b.ts')?.matches[0]).toMatchObject({ line: 9, ranges: [{ start: 2, end: 5 }] });
  });

  it('surfaces a ripgrep error (e.g. bad regex) when there were no matches', async () => {
    const child = fakeChild();
    const service = serviceWith([child]);
    const promise = service.search({ query: '(', regex: true });
    child.stderr.emit('data', 'regex parse error:\n  unclosed group\n');
    child.emit('close', 2);
    expect((await promise).error).toMatch(/regex parse error/);
  });

  it('kills the previous search when a new one starts', async () => {
    const first = fakeChild();
    const second = fakeChild();
    const service = serviceWith([first, second]);
    const p1 = service.search({ query: 'foo' });
    service.search({ query: 'bar' });
    expect(first.killed).toBe(true);
    first.emit('close', 0);
    await p1;
    second.emit('close', 0);
  });
});

function makeClient(): IClientSession & { sent: OutboundMessage[] } {
  const sent: OutboundMessage[] = [];
  return { id: 'c1', sent, send: (m) => sent.push(m as OutboundMessage), close: vi.fn() };
}

const broadcaster: IBroadcaster = { broadcast: vi.fn(), sendTo: vi.fn() };

describe('SearchController — one query action, results echo the window', () => {
  beforeEach(() => {
    resetVscodeMock();
    state.workspaceFolders = [{ uri: { fsPath: '/repo' } }];
  });

  it('answers an empty query with empty results (never crashes) echoing the window', async () => {
    const controller = new SearchController(broadcaster, new SearchService(vi.fn() as never));
    const client = makeClient();
    await controller.handle({ id: 'm1', channel: 'search', action: 'query', payload: { query: '' }, window: 'w1' }, client);
    expect(client.sent[0]).toMatchObject({ id: 'm1', channel: 'search', event: 'results', window: 'w1' });
  });
});
