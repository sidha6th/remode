import { serializeCommand } from '../../src/features/connection/helpers/bridge';
import { parseSocketEvent } from '../../src/features/connection/helpers/socket-event.parser';

const presence = { id: 'w1', name: 'remode', workspacePath: '/w', pid: 1, openedAt: 2 };
const summary = { id: 't1', name: 'zsh', path: '/w', type: 'zsh' };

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
