import { useSessionsStore } from '../../src/features/sessions/controllers/sessions.store';
import { useTerminalsStore } from '../../src/features/sessions/controllers/terminals.store';
import { TerminalSummary } from '../../src/common/types';

const W1 = 'session:w1/terminals';
const W2 = 'session:w2/terminals';

function term(id: string, over: Partial<TerminalSummary> = {}): TerminalSummary {
  return { id, name: 'zsh', path: '/x', type: 'zsh', ...over };
}

function ids(url: string): string[] {
  return (useTerminalsStore.getState().itemsFor(url) ?? []).map((item) => item.id);
}

describe('resource stores', () => {
  beforeEach(() => {
    useSessionsStore.setState({ data: new Map() });
    useTerminalsStore.setState({ data: new Map() });
  });

  it('keys each slice by its event url', () => {
    useTerminalsStore.getState().setFor(W1, [term('a')]);
    useTerminalsStore.getState().setFor(W2, [term('b')]);
    expect(ids(W1)).toEqual(['a']);
    expect(ids(W2)).toEqual(['b']);
  });

  it('keeps windows isolated — updating one slice leaves the other identical', () => {
    useTerminalsStore.getState().setFor(W1, [term('a')]);
    useTerminalsStore.getState().setFor(W2, [term('b')]);
    const w1Before = useTerminalsStore.getState().itemsFor(W1);

    useTerminalsStore.getState().upsertIn(W2, term('c'));

    expect(Object.is(useTerminalsStore.getState().itemsFor(W1), w1Before)).toBe(true);
    expect(ids(W2)).toEqual(['b', 'c']);
  });

  it('ignores the query string so pagination shares one slice', () => {
    useTerminalsStore.getState().setFor(`${W1}?limit=20`, [term('a')]);
    useTerminalsStore.getState().upsertIn(W1, term('b'));
    expect(ids(W1)).toEqual(['a', 'b']);
  });

  it('does not invent a slice for a window that was never loaded', () => {
    useTerminalsStore.getState().upsertIn(W1, term('a'));
    expect(useTerminalsStore.getState().itemsFor(W1)).toBeUndefined();
  });

  it('upserts without duplicating and removes by id', () => {
    useTerminalsStore.getState().setFor(W1, [term('a')]);
    useTerminalsStore.getState().upsertIn(W1, term('a', { name: 'renamed' }));
    expect(useTerminalsStore.getState().itemsFor(W1)).toHaveLength(1);
    expect(useTerminalsStore.getState().itemsFor(W1)?.[0].name).toBe('renamed');

    useTerminalsStore.getState().removeFrom(W1, 'a');
    expect(ids(W1)).toEqual([]);
  });

  it('removing from an unloaded slice is a no-op', () => {
    useTerminalsStore.getState().removeFrom(W2, 'ghost');
    expect(useTerminalsStore.getState().itemsFor(W2)).toBeUndefined();
  });

  it('drops a slice to reclaim it when a page leaves', () => {
    useTerminalsStore.getState().setFor(W1, [term('a')]);
    useTerminalsStore.getState().drop(W1);
    expect(useTerminalsStore.getState().itemsFor(W1)).toBeUndefined();
  });

  it('serves the sessions list from the same factory', () => {
    useSessionsStore.getState().setFor('sessions', [
      { id: 'w1', name: 'a', workspacePath: null, pid: 1, openedAt: 1 }
    ]);
    expect(useSessionsStore.getState().itemsFor('sessions')).toHaveLength(1);
  });
});
