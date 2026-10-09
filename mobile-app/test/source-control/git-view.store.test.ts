import { useGitViewStore } from '../../src/features/source-control/controllers/git-view.store';
import { useScmCollapse } from '../../src/features/source-control/controllers/scm-collapse.store';
import { useSelectedFile } from '../../src/features/source-control/controllers/selected-file.store';
import { GIT_SECTIONS, GIT_VIEW_MODES } from '../../src/features/source-control/constants/git-changes.constants';

describe('git-view store — local, persisted UI state (RULEBOOK §18 exempts local UI state)', () => {
  beforeEach(() => useGitViewStore.setState({ mode: GIT_VIEW_MODES.LIST }));

  it('defaults to VS Code’s default view mode (list)', () => {
    expect(useGitViewStore.getState().mode).toBe(GIT_VIEW_MODES.LIST);
  });

  it('toggles between list and tree', () => {
    useGitViewStore.getState().toggleMode();
    expect(useGitViewStore.getState().mode).toBe(GIT_VIEW_MODES.TREE);
    useGitViewStore.getState().toggleMode();
    expect(useGitViewStore.getState().mode).toBe(GIT_VIEW_MODES.LIST);
  });
});

describe('scm collapse store — the shared collapse factory, keyed by row key', () => {
  beforeEach(() => useScmCollapse.setState({ collapsed: {} }));

  it('defaults everything to expanded', () => {
    expect(useScmCollapse.getState().isCollapsed(GIT_SECTIONS.STAGED)).toBe(false);
    expect(useScmCollapse.getState().isCollapsed('working/src')).toBe(false);
  });

  it('collapses sections and directories independently in one store, without key collisions', () => {
    useScmCollapse.getState().toggle(GIT_SECTIONS.STAGED);
    useScmCollapse.getState().toggle('staged/src');

    expect(useScmCollapse.getState().isCollapsed(GIT_SECTIONS.STAGED)).toBe(true);
    expect(useScmCollapse.getState().isCollapsed('staged/src')).toBe(true);
    expect(useScmCollapse.getState().isCollapsed(GIT_SECTIONS.WORKING)).toBe(false);
    expect(useScmCollapse.getState().isCollapsed('working/src')).toBe(false);
  });

  it('toggles back to expanded', () => {
    useScmCollapse.getState().toggle('staged/src');
    useScmCollapse.getState().toggle('staged/src');
    expect(useScmCollapse.getState().isCollapsed('staged/src')).toBe(false);
  });
});

describe('selected-file store — the "you were here" marker, per window, persisted locally', () => {
  beforeEach(() => useSelectedFile.setState({ selected: {} }));

  it('remembers the last selected file per window without collision', () => {
    useSelectedFile.getState().select('winA', '/repo', 'src/a.ts');
    useSelectedFile.getState().select('winB', '/lib', 'src/b.ts');
    expect(useSelectedFile.getState().selected.winA).toEqual({ root: '/repo', path: 'src/a.ts' });
    expect(useSelectedFile.getState().selected.winB).toEqual({ root: '/lib', path: 'src/b.ts' });
  });

  it('overwrites the selection for a window when another file is opened', () => {
    useSelectedFile.getState().select('winA', '/repo', 'src/a.ts');
    useSelectedFile.getState().select('winA', '/repo', 'src/c.ts');
    expect(useSelectedFile.getState().selected.winA).toEqual({ root: '/repo', path: 'src/c.ts' });
  });
});
