import { serializeCommand } from '../../src/features/connection/helpers/bridge';
import { parseSocketEvent } from '../../src/features/connection/helpers/socket-event.parser';

const presence = { id: 'w1', name: 'remode', workspacePath: '/w', pid: 1, openedAt: 2 };
const summary = { id: 't1', name: 'zsh', path: '/w', type: 'zsh' };
const tree = {
  available: true,
  repositories: [
    {
      root: '/repo',
      name: 'repo',
      description: '',
      branch: 'main',
      kind: 'repository',
      merge: [],
      staged: [{ name: 'a.ts', path: 'a.ts', type: 'file', status: 1, staged: true }],
      working: [
        {
          name: 'src',
          path: 'src',
          type: 'dir',
          children: [{ name: 'b.ts', path: 'src/b.ts', type: 'file', status: 5, staged: false }]
        }
      ]
    }
  ]
};

function frame(value: object): string {
  return JSON.stringify(value);
}

describe('parseSocketEvent', () => {
  it('parses lifecycle events', () => {
    expect(parseSocketEvent(frame({ type: 'ready' }))).toEqual({ type: 'ready' });
    expect(parseSocketEvent(frame({ type: 'status', connected: true }))).toEqual({
      type: 'status',
      connected: true
    });
    expect(parseSocketEvent(frame({ type: 'error', message: 'boom' }))).toEqual({
      type: 'error',
      message: 'boom'
    });
  });

  it('narrows a resource message into a typed sessions event', () => {
    expect(parseSocketEvent(frame({ type: 'message', channel: 'resource', event: 'sessions', payload: [presence] }))).toEqual(
      { type: 'sessions', url: 'sessions', sessions: [presence] }
    );
  });

  it('narrows a resource message into a typed terminals event carrying its window', () => {
    expect(
      parseSocketEvent(
        frame({ type: 'message', channel: 'resource', event: 'session:w1/terminals', payload: [summary] })
      )
    ).toEqual({ type: 'terminals', url: 'session:w1/terminals', window: 'w1', terminals: [summary] });
  });

  it('drops malformed entries instead of trusting the payload', () => {
    const event = parseSocketEvent(
      frame({ type: 'message', channel: 'resource', event: 'session:w1/terminals', payload: [summary, { id: 9 }, null] })
    );
    expect(event).toEqual({ type: 'terminals', url: 'session:w1/terminals', window: 'w1', terminals: [summary] });
  });

  it('defaults a non-array payload to an empty list', () => {
    expect(parseSocketEvent(frame({ type: 'message', channel: 'resource', event: 'sessions', payload: 'nope' }))).toEqual({
      type: 'sessions',
      url: 'sessions',
      sessions: []
    });
  });

  it('parses a successful create and a failed create', () => {
    expect(parseSocketEvent(frame({ type: 'created', status: 'success', terminal: summary, window: 'w1' }))).toEqual({
      type: 'created',
      status: 'success',
      retryable: true,
      terminal: summary,
      error: null,
      window: 'w1'
    });
    expect(parseSocketEvent(frame({ type: 'created', status: 'failed', error: 'ENOENT' }))).toEqual({
      type: 'created',
      status: 'failed',
      terminal: null,
      error: 'ENOENT',
      retryable: true,
      window: null
    });
  });

  it('drops a created frame with no/unknown status instead of claiming the create failed', () => {
    expect(parseSocketEvent(frame({ type: 'created' }))).toBeNull();
    expect(parseSocketEvent(frame({ type: 'created', status: 'weird' }))).toBeNull();
  });

  it('drops an old-shape created frame rather than reporting a false failure', () => {
    const legacy = { type: 'created', id: 't1', name: 'zsh', shell: '/bin/zsh', cwd: '/w', pid: 4242 };
    expect(parseSocketEvent(frame(legacy))).toBeNull();
  });

  it('parses an exit event and requires a terminal id', () => {
    expect(parseSocketEvent(frame({ type: 'exit', sessionId: 't1', code: 0, window: 'w1' }))).toEqual({
      type: 'exit',
      terminalId: 't1',
      window: 'w1'
    });
    expect(parseSocketEvent(frame({ type: 'exit', code: 0 }))).toBeNull();
  });

  it('narrows a git tree message into a typed gitTree event carrying its window', () => {
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'git', event: 'tree', payload: tree, window: 'w1' }))
    ).toEqual({ type: 'gitTree', window: 'w1', tree });
  });

  it('narrows a git content message into a typed gitContent event carrying both file sides', () => {
    const content = {
      root: '/repo',
      path: 'src/a.ts',
      staged: false,
      status: 5,
      original: { text: 'old', bytes: 3, binary: false, tooLarge: false },
      modified: { text: 'new', bytes: 3, binary: false, tooLarge: false }
    };
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'git', event: 'content', payload: content, window: 'w1' }))
    ).toEqual({ type: 'gitContent', window: 'w1', content });
  });

  it('drops a git content frame whose sides are malformed rather than rendering a half-read file', () => {
    const bad = {
      path: 'src/a.ts',
      staged: false,
      status: 5,
      original: { text: 'old' },
      modified: { text: 'new', bytes: 3, binary: false, tooLarge: false }
    };
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'git', event: 'content', payload: bad, window: 'w1' }))
    ).toBeNull();
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'git', event: 'content', payload: bad }))
    ).toBeNull();
  });

  it('surfaces a git error frame instead of dropping it (a failed stage must not be a silent no-op)', () => {
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'git', event: 'error', error: 'index.lock held', window: 'w1' }))
    ).toEqual({ type: 'gitError', window: 'w1', message: 'index.lock held' });
  });

  it('still surfaces a git error with no window, falling back to the socket-level error', () => {
    expect(parseSocketEvent(frame({ type: 'message', channel: 'git', event: 'error', error: 'boom' }))).toEqual({
      type: 'gitError',
      window: null,
      message: 'boom'
    });
  });

  it('drops a git tree frame with no window or an invalid payload', () => {
    expect(parseSocketEvent(frame({ type: 'message', channel: 'git', event: 'tree', payload: tree }))).toBeNull();
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'git', event: 'tree', payload: { available: true }, window: 'w1' }))
    ).toBeNull();
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'git', event: 'diff', payload: tree, window: 'w1' }))
    ).toBeNull();
  });

  it('narrows a filesystem tree message into a typed filesTree event carrying the dir + sorted entries', () => {
    const payload = { dir: '/repo', entries: [{ name: 'src', path: '/repo/src', type: 'directory' }] };
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'filesystem', event: 'tree', payload, window: 'w1' }))
    ).toEqual({ type: 'filesTree', window: 'w1', tree: payload });
  });

  it('narrows a filesystem changed message into a typed filesChanged event', () => {
    const change = { path: '/repo/src/new.ts', kind: 'created' };
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'filesystem', event: 'changed', payload: change, window: 'w1' }))
    ).toEqual({ type: 'filesChanged', window: 'w1', change });
  });

  it('narrows an editor content message into a typed editorOpened event', () => {
    const content = {
      path: '/repo/a.ts',
      name: 'a.ts',
      content: 'const a = 1',
      languageId: 'typescript',
      binary: false,
      tooLarge: false
    };
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'editor', event: 'opened', payload: content, window: 'w1' }))
    ).toEqual({ type: 'editorOpened', window: 'w1', content });
  });

  it('narrows an editor list message into a typed editors event, dropping malformed rows', () => {
    const good = { path: '/a.ts', name: 'a.ts', active: true, dirty: false };
    expect(
      parseSocketEvent(
        frame({ type: 'message', channel: 'editor', event: 'editors', payload: [good, { path: 5 }], window: 'w1' })
      )
    ).toEqual({ type: 'editors', window: 'w1', editors: [good] });
  });

  it('narrows an editor tokens message into a typed editorTokens event', () => {
    const tokens = { path: '/repo/a.ts', tokenTypes: ['keyword', 'string'], data: [0, 0, 3, 0, 0] };
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'editor', event: 'tokens', payload: tokens, window: 'w1' }))
    ).toEqual({ type: 'editorTokens', window: 'w1', tokens });
  });

  it('narrows editor formatted + hover messages into typed events', () => {
    const content = {
      path: '/repo/a.ts',
      name: 'a.ts',
      content: 'const a = 1;',
      languageId: 'typescript',
      binary: false,
      tooLarge: false
    };
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'editor', event: 'formatted', payload: content, window: 'w1' }))
    ).toEqual({ type: 'editorFormatted', window: 'w1', content });

    const hover = { path: '/repo/a.ts', line: 3, character: 6, contents: 'const a: number' };
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'editor', event: 'hover', payload: hover, window: 'w1' }))
    ).toEqual({ type: 'editorHover', window: 'w1', hover });
  });

  it('narrows editor completions + signature messages into typed events', () => {
    const completions = {
      path: '/repo/a.ts',
      requestId: 5,
      items: [{ label: 'map', insertText: 'map', type: 'method', detail: '(method) map' }]
    };
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'editor', event: 'completions', payload: completions, window: 'w1' }))
    ).toEqual({ type: 'editorCompletions', window: 'w1', completions });

    const signature = { path: '/repo/a.ts', label: 'add(a, b)', activeParameter: 'b', documentation: 'adds' };
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'editor', event: 'signature', payload: signature, window: 'w1' }))
    ).toEqual({ type: 'editorSignature', window: 'w1', signature });
  });

  it('drops an editor frame with no window or a malformed content payload', () => {
    const bad = { path: '/a.ts', name: 'a.ts', content: 'x', binary: false, tooLarge: false };
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'editor', event: 'opened', payload: bad, window: 'w1' }))
    ).toBeNull();
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'editor', event: 'editors', payload: [], window: '' }))
    ).toBeNull();
  });

  it('drops a filesystem frame with no window, a bad entry, or an unrelated event (watching)', () => {
    const payload = { dir: '/repo', entries: [{ name: 'src', path: '/repo/src', type: 'directory' }] };
    expect(parseSocketEvent(frame({ type: 'message', channel: 'filesystem', event: 'tree', payload }))).toBeNull();
    expect(
      parseSocketEvent(
        frame({ type: 'message', channel: 'filesystem', event: 'tree', payload: { dir: '/repo', entries: [{ name: 'x' }] }, window: 'w1' })
      )
    ).toBeNull();
    expect(
      parseSocketEvent(frame({ type: 'message', channel: 'filesystem', event: 'watching', payload: { watching: true }, window: 'w1' }))
    ).toBeNull();
  });

  it('returns null for unknown types, other channels and invalid json', () => {
    expect(parseSocketEvent(frame({ type: 'nope' }))).toBeNull();
    expect(parseSocketEvent(frame({ type: 'message', channel: 'git', event: 'status' }))).toBeNull();
    expect(parseSocketEvent('not-json')).toBeNull();
    expect(parseSocketEvent('null')).toBeNull();
  });
});

describe('serializeCommand', () => {
  it('serializes a command to json', () => {
    expect(serializeCommand({ type: 'input', data: 'ls\n' })).toBe('{"type":"input","data":"ls\\n"}');
  });
});
