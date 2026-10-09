import { useOpenEditors } from '../../src/features/editor/controllers/open-editors.store';
import { editorKey, useEditorContent } from '../../src/features/editor/controllers/editor-content.store';
import { useEditorSession } from '../../src/features/editor/controllers/editor-session.store';
import { useEditorTokens } from '../../src/features/editor/controllers/editor-tokens.store';
import { useEditorHover } from '../../src/features/editor/controllers/editor-hover.store';
import { useEditorCompletions } from '../../src/features/editor/controllers/editor-completions.store';
import { useEditorSignature } from '../../src/features/editor/controllers/editor-signature.store';
import { useEditorReveal } from '../../src/features/editor/controllers/editor-reveal.store';
import { useEditorHighlights } from '../../src/features/editor/controllers/editor-highlights.store';
import { openInEditor } from '../../src/features/editor/helpers/open-in-editor';
import { onEditors, refreshEditors } from '../../src/features/connection/helpers/editor-events';
import { selectTab } from '../../src/features/editor/presentation/EditorScreen/editor-actions';
import { EditorSummary } from '../../src/common/types';
import { parseEditorMessage } from '../../src/features/editor/helpers/editor-message';
import { editorNotice } from '../../src/features/editor/helpers/editor-notice';
import { EditorContent } from '../../src/common/types';

const content = (over: Partial<EditorContent> = {}): EditorContent => ({
  path: '/repo/a.ts',
  name: 'a.ts',
  content: 'x',
  languageId: 'typescript',
  binary: false,
  tooLarge: false,
  ...over
});

beforeEach(() => {
  useOpenEditors.setState({ editors: new Map() });
  useEditorContent.setState({ contents: new Map() });
  useEditorSession.setState({ active: {}, dirty: {}, drafts: {} });
  useEditorTokens.setState({ tokens: new Map() });
  useEditorHover.setState({ contents: null });
  useEditorCompletions.setState({ result: null });
  useEditorSignature.setState({ signature: null });
  useEditorReveal.setState({ reveals: {} });
  useEditorHighlights.setState({ highlights: {} });
});

describe('editor stores', () => {
  it('keeps open editors per window', () => {
    useOpenEditors.getState().setFor('w', [{ path: '/a', name: 'a', active: true, dirty: false }]);
    expect(useOpenEditors.getState().editors.get('w')?.[0].path).toBe('/a');
  });

  it('keys content by window + path', () => {
    useEditorContent.getState().setContent('w', content());
    expect(useEditorContent.getState().contents.get(editorKey('w', '/repo/a.ts'))?.content).toBe('x');
  });

  it('keys semantic tokens by window + path', () => {
    useEditorTokens.getState().setTokens('w', { path: '/repo/a.ts', tokenTypes: ['keyword'], data: [0, 0, 3, 0, 0] });
    expect(useEditorTokens.getState().tokens.get(editorKey('w', '/repo/a.ts'))?.tokenTypes).toEqual(['keyword']);
  });

  it('shows and clears the hover sheet contents', () => {
    useEditorHover.getState().show('const a: number');
    expect(useEditorHover.getState().contents).toBe('const a: number');
    useEditorHover.getState().clear();
    expect(useEditorHover.getState().contents).toBeNull();
  });

  it('openInEditor requests the file, activates it, and queues a reveal (line + match range)', () => {
    const send = jest.fn();
    openInEditor(send, 'w', '/repo/a.ts', { line: 42, from: 4, to: 9 });
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({ channel: 'editor', action: 'open', window: 'w', payload: { path: '/repo/a.ts' } })
    );
    expect(useEditorSession.getState().active['w']).toBe('/repo/a.ts');
    expect(useEditorReveal.getState().reveals[editorKey('w', '/repo/a.ts')]).toEqual({ line: 42, from: 4, to: 9 });
    useEditorReveal.getState().clear('w', '/repo/a.ts');
    expect(useEditorReveal.getState().reveals[editorKey('w', '/repo/a.ts')]).toBeUndefined();
  });

  it('openInEditor without a reveal queues none', () => {
    openInEditor(jest.fn(), 'w', '/repo/b.ts');
    expect(useEditorReveal.getState().reveals[editorKey('w', '/repo/b.ts')]).toBeUndefined();
  });

  it('openInEditor stores search highlights per file; clearAll drops them', () => {
    openInEditor(jest.fn(), 'w', '/repo/a.ts', { line: 1 }, [{ line: 1, from: 0, to: 2 }]);
    expect(useEditorHighlights.getState().highlights[editorKey('w', '/repo/a.ts')]).toHaveLength(1);
    useEditorHighlights.getState().clearAll();
    expect(useEditorHighlights.getState().highlights).toEqual({});
  });

  it('holds the latest completions result and the current signature', () => {
    const result = { path: '/a', requestId: 3, items: [{ label: 'map', insertText: 'map', type: 'method', detail: '' }] };
    useEditorCompletions.getState().setResult(result);
    expect(useEditorCompletions.getState().result?.requestId).toBe(3);
    useEditorSignature.getState().show({ path: '/a', label: 'add(a, b)', activeParameter: 'b', documentation: '' });
    expect(useEditorSignature.getState().signature?.label).toBe('add(a, b)');
    useEditorSignature.getState().clear();
    expect(useEditorSignature.getState().signature).toBeNull();
  });

  it('tracks dirty + drafts and clearFile drops both', () => {
    const s = useEditorSession.getState();
    s.setDirty('w', '/a', true);
    s.setDraft('w', '/a', 'edited');
    expect(useEditorSession.getState().dirty[editorKey('w', '/a')]).toBe(true);
    expect(useEditorSession.getState().drafts[editorKey('w', '/a')]).toBe('edited');
    useEditorSession.getState().clearFile('w', '/a');
    expect(useEditorSession.getState().dirty[editorKey('w', '/a')]).toBeUndefined();
    expect(useEditorSession.getState().drafts[editorKey('w', '/a')]).toBeUndefined();
  });
});

describe('onEditors — mirror VS Code active editor to the phone', () => {
  const tab = (path: string, active: boolean, dirty = false): EditorSummary => ({
    path,
    name: path.slice(1),
    active,
    dirty
  });

  it('follows VS Code active editor and fetches its content when not loaded', () => {
    const send = jest.fn();
    onEditors({ type: 'editors', window: 'w', editors: [tab('/a.ts', true), tab('/b.ts', false)] }, send);
    expect(useEditorSession.getState().active['w']).toBe('/a.ts');
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({ channel: 'editor', action: 'open', payload: { path: '/a.ts' } })
    );
  });

  it('does not re-request content for an already-loaded active file', () => {
    useEditorContent.getState().setContent('w', content({ path: '/a.ts' }));
    const send = jest.fn();
    onEditors({ type: 'editors', window: 'w', editors: [tab('/a.ts', true)] }, send);
    expect(send).not.toHaveBeenCalled();
  });

  it('never switches the phone away from a file with unsaved edits', () => {
    useEditorSession.setState({ active: { w: '/a.ts' }, dirty: { [editorKey('w', '/a.ts')]: true }, drafts: {} });
    onEditors({ type: 'editors', window: 'w', editors: [tab('/a.ts', false), tab('/b.ts', true)] }, jest.fn());
    expect(useEditorSession.getState().active['w']).toBe('/a.ts');
  });

  it('clears the active file when VS Code closed it with nothing else active', () => {
    useEditorSession.setState({ active: { w: '/a.ts' }, dirty: {}, drafts: {} });
    onEditors({ type: 'editors', window: 'w', editors: [tab('/b.ts', false)] }, jest.fn());
    expect(useEditorSession.getState().active['w']).toBeNull();
  });
});

describe('refreshEditors + selectTab focus (reconnect + two-way focus)', () => {
  it('re-requests the list for every known window (reconnect resync)', () => {
    useOpenEditors.getState().setFor('w1', []);
    useOpenEditors.getState().setFor('w2', []);
    const send = jest.fn();
    refreshEditors(send);
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ action: 'list', window: 'w1' }));
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ action: 'list', window: 'w2' }));
  });

  it('selectTab drives VS Code focus so the mirror keeps the tap', () => {
    const send = jest.fn();
    const webRef = { current: { postMessage: jest.fn() } } as never;
    selectTab(send, webRef, { current: null }, 'w', '/a.ts');
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({ channel: 'editor', action: 'focus', payload: { path: '/a.ts' } })
    );
    expect(useEditorSession.getState().active['w']).toBe('/a.ts');
  });
});

describe('EDITOR_LANGUAGES — broad grammar coverage keyed by extension', () => {
  const { EDITOR_LANGUAGES } = require('../../src/features/editor/constants/editor.constants');
  it('parses TS/TSX/JSX as their own variants and covers many languages', () => {
    expect(EDITOR_LANGUAGES.ts).toBe('typescript');
    expect(EDITOR_LANGUAGES.tsx).toBe('tsx');
    expect(EDITOR_LANGUAGES.jsx).toBe('jsx');
    expect(EDITOR_LANGUAGES.go).toBe('go');
    expect(EDITOR_LANGUAGES.rs).toBe('rust');
    expect(EDITOR_LANGUAGES.java).toBe('java');
    expect(EDITOR_LANGUAGES.yaml).toBe('yaml');
    expect(EDITOR_LANGUAGES.sh).toBe('shell');
    expect(EDITOR_LANGUAGES.rb).toBe('ruby');
    expect(EDITOR_LANGUAGES.c).toBe('cpp');
  });
});

describe('parseEditorMessage', () => {
  it('parses dirty, ready and text messages', () => {
    expect(parseEditorMessage(JSON.stringify({ type: 'dirty', path: '/a' }))).toEqual({ type: 'dirty', path: '/a' });
    expect(parseEditorMessage(JSON.stringify({ type: 'ready', path: '/a' }))).toEqual({ type: 'ready', path: '/a' });
    expect(
      parseEditorMessage(JSON.stringify({ type: 'text', path: '/a', text: 'hi', intent: 'save' }))
    ).toEqual({ type: 'text', path: '/a', text: 'hi', intent: 'save' });
    expect(
      parseEditorMessage(JSON.stringify({ type: 'hover', path: '/a', line: 3, character: 6 }))
    ).toEqual({ type: 'hover', path: '/a', line: 3, character: 6 });
    expect(
      parseEditorMessage(
        JSON.stringify({ type: 'completions', path: '/a', requestId: 2, content: 'arr.', line: 0, character: 4 })
      )
    ).toEqual({ type: 'completions', path: '/a', requestId: 2, content: 'arr.', line: 0, character: 4 });
    expect(
      parseEditorMessage(JSON.stringify({ type: 'signature', path: '/a', content: 'f(', line: 0, character: 2 }))
    ).toEqual({ type: 'signature', path: '/a', content: 'f(', line: 0, character: 2 });
    expect(
      parseEditorMessage(JSON.stringify({ type: 'signatureClear', path: '/a' }))
    ).toEqual({ type: 'signatureClear', path: '/a' });
  });

  it('drops malformed or non-JSON messages', () => {
    expect(parseEditorMessage('not json')).toBeNull();
    expect(parseEditorMessage(JSON.stringify({ type: 'text', path: '/a' }))).toBeNull();
    expect(parseEditorMessage(JSON.stringify({ type: 'dirty' }))).toBeNull();
  });
});

describe('editorNotice', () => {
  it('reports no-file, loading, binary, too-large, then null for editable content', () => {
    expect(editorNotice(null, undefined)).toBe('No file open');
    expect(editorNotice('/a', undefined)).toBe('Opening…');
    expect(editorNotice('/a', content({ binary: true }))).toBe('Binary file — cannot edit');
    expect(editorNotice('/a', content({ tooLarge: true }))).toBe('File too large to edit');
    expect(editorNotice('/a', content())).toBeNull();
  });
});
