import { SCM_SECTION_KINDS, toScmSections } from '../../src/features/source-control/helpers/scm-sections';
import { GIT_VIEW_MODES } from '../../src/features/source-control/constants/git-changes.constants';
import { GitRepoTree, GitTreePayload } from '../../src/common/types';

function file(name: string) {
  return { name, path: name, type: 'file' as const, status: 5, staged: false };
}

function repo(over: Partial<GitRepoTree>): GitRepoTree {
  return {
    root: '/repo',
    name: 'repo',
    description: '',
    branch: 'main',
    kind: 'repository',
    merge: [],
    staged: [],
    working: [file('a.ts')],
    ...over
  };
}

function payload(repositories: GitRepoTree[]): GitTreePayload {
  return { available: true, repositories };
}

const open = () => false;

describe('toScmSections — VS Code multi-repo grouping', () => {
  it('a single repo renders FLAT: no repo header, its groups at depth 0, files at depth 1', () => {
    const sections = toScmSections(payload([repo({})]), 'w1', GIT_VIEW_MODES.LIST, open);
    expect(sections.map((s) => [s.kind, s.title])).toEqual([[SCM_SECTION_KINDS.GROUP, 'Changes']]);
    expect(sections[0].root).toBe('/repo');
    expect(sections[0].depth).toBe(0);
    expect(sections[0].data[0].depth).toBe(1);
  });

  it('with many repos, groups indent one level under the repo header, files one level under that', () => {
    const sections = toScmSections(
      payload([repo({ root: '/a', name: 'a' }), repo({ root: '/b', name: 'b' })]),
      'w1',
      GIT_VIEW_MODES.LIST,
      open
    );
    const repoHeader = sections.find((s) => s.kind === SCM_SECTION_KINDS.REPO && s.root === '/a');
    const group = sections.find((s) => s.kind === SCM_SECTION_KINDS.GROUP && s.root === '/a');
    expect(repoHeader?.depth).toBe(0);
    expect(group?.depth).toBe(1);
    expect(group?.data[0].depth).toBe(2);
  });

  it('keeps the always-shown Changes group but hides empty Staged/Merge (VS Code hideWhenEmpty)', () => {
    const sections = toScmSections(
      payload([repo({ staged: [file('s.ts')], merge: [file('c.ts')] })]),
      'w1',
      GIT_VIEW_MODES.LIST,
      open
    );
    expect(sections.map((s) => s.title)).toEqual(['Merge Changes', 'Staged Changes', 'Changes']);
  });

  it('with MANY repos, each gets a repo header (carrying kind) followed by its groups', () => {
    const sections = toScmSections(
      payload([
        repo({ root: '/a', name: 'a' }),
        repo({ root: '/b', name: 'b (worktree)', kind: 'worktree', branch: 'feature' })
      ]),
      'w1',
      GIT_VIEW_MODES.LIST,
      open
    );
    expect(sections.map((s) => [s.kind, s.repoName])).toEqual([
      [SCM_SECTION_KINDS.REPO, 'a'],
      [SCM_SECTION_KINDS.GROUP, 'a'],
      [SCM_SECTION_KINDS.REPO, 'b (worktree)'],
      [SCM_SECTION_KINDS.GROUP, 'b (worktree)']
    ]);
    const worktreeHeader = sections.find((s) => s.kind === SCM_SECTION_KINDS.REPO && s.root === '/b');
    expect(worktreeHeader).toMatchObject({ repoKind: 'worktree', branch: 'feature' });
  });

  it('a collapsed repo header hides its groups but keeps the header (keyed window/root)', () => {
    const collapsed = (key: string) => key === 'w1/a';
    const sections = toScmSections(
      payload([repo({ root: 'a', name: 'a' }), repo({ root: 'b', name: 'b' })]),
      'w1',
      GIT_VIEW_MODES.LIST,
      collapsed
    );
    expect(sections.map((s) => [s.kind, s.root])).toEqual([
      [SCM_SECTION_KINDS.REPO, 'a'],
      [SCM_SECTION_KINDS.REPO, 'b'],
      [SCM_SECTION_KINDS.GROUP, 'b']
    ]);
  });

  it('an unavailable or empty payload produces no sections', () => {
    expect(toScmSections({ available: false, repositories: [] }, 'w1', GIT_VIEW_MODES.LIST, open)).toEqual([]);
    expect(toScmSections(undefined, 'w1', GIT_VIEW_MODES.LIST, open)).toEqual([]);
  });
});
