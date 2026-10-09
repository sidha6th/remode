import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EditorService } from '../../src/features/editor/editor.service';
import {
  CompletionItemKind,
  TabInputText,
  commands,
  fs,
  state,
  window,
  workspace,
  resetVscodeMock
} from '../mocks/vscode';

function textDoc(fsPath: string, text: string, languageId = 'typescript') {
  return {
    uri: { fsPath },
    languageId,
    isDirty: false,
    getText: () => text,
    positionAt: (offset: number) => ({ offset }),
    save: vi.fn(async () => true)
  };
}

describe('EditorService', () => {
  beforeEach(() => resetVscodeMock());

  it('lists open text editors from the tab groups, deduped, with dirty + active flags', () => {
    state.tabGroups = [
      {
        tabs: [
          { input: new TabInputText({ fsPath: '/repo/a.ts' }), isActive: true },
          { input: { other: true }, isActive: false }
        ]
      }
    ];
    state.documents = [{ uri: { fsPath: '/repo/a.ts' }, isDirty: true }];
    expect(new EditorService().listOpenEditors()).toEqual([
      { path: '/repo/a.ts', name: 'a.ts', active: true, dirty: true }
    ]);
  });

  it('open returns content + languageId and opens the file in VS Code too', async () => {
    fs.readFile.mockResolvedValue(new TextEncoder().encode('const a = 1'));
    workspace.openTextDocument.mockResolvedValue(textDoc('/repo/a.ts', 'const a = 1', 'typescript'));

    const content = await new EditorService().open('/repo/a.ts');
    expect(content).toEqual({
      path: '/repo/a.ts',
      name: 'a.ts',
      content: 'const a = 1',
      languageId: 'typescript',
      binary: false,
      tooLarge: false
    });
    expect(window.showTextDocument).toHaveBeenCalled();
  });

  it('open short-circuits a binary file: no content, never opens it in VS Code', async () => {
    fs.readFile.mockResolvedValue(new Uint8Array([104, 0, 105]));
    const content = await new EditorService().open('/repo/logo.png');
    expect(content.binary).toBe(true);
    expect(content.content).toBe('');
    expect(window.showTextDocument).not.toHaveBeenCalled();
  });

  it('save replaces the whole document then saves it through VS Code (settings/format-on-save)', async () => {
    const doc = textDoc('/repo/a.ts', 'const a = 1;\n');
    workspace.openTextDocument.mockResolvedValue(doc);

    const saved = await new EditorService().save('/repo/a.ts', 'const a=1');
    expect(workspace.applyEdit).toHaveBeenCalledOnce();
    const edit = workspace.applyEdit.mock.calls[0][0];
    expect(edit.edits[0].newText).toBe('const a=1');
    expect(doc.save).toHaveBeenCalledOnce();
    expect(saved.content).toBe('const a = 1;\n');
  });

  it('focus reveals the file in VS Code (drives the machine active editor)', async () => {
    await new EditorService().focus('/repo/a.ts');
    expect(window.showTextDocument).toHaveBeenCalledWith({ fsPath: '/repo/a.ts', path: '/repo/a.ts' }, { preview: false });
  });

  it('close closes the matching tab and returns the remaining editors', async () => {
    const tab = { input: new TabInputText({ fsPath: '/repo/a.ts' }), isActive: true };
    state.tabGroups = [{ tabs: [tab] }];
    await new EditorService().close('/repo/a.ts');
    expect(window.tabGroups.close).toHaveBeenCalledWith(tab);
  });

  it('semanticTokens returns the legend token types + raw data array', async () => {
    commands.executeCommand
      .mockResolvedValueOnce({ tokenTypes: ['keyword', 'string'], tokenModifiers: [] })
      .mockResolvedValueOnce({ data: new Uint32Array([0, 0, 3, 0, 0]) });
    const tokens = await new EditorService().semanticTokens('/repo/a.ts');
    expect(tokens).toEqual({ path: '/repo/a.ts', tokenTypes: ['keyword', 'string'], data: [0, 0, 3, 0, 0] });
  });

  it('semanticTokens returns empty when no provider answers', async () => {
    commands.executeCommand.mockResolvedValue(undefined);
    expect(await new EditorService().semanticTokens('/repo/a.ts')).toEqual({
      path: '/repo/a.ts',
      tokenTypes: [],
      data: []
    });
  });

  it('format applies the phone content, runs the formatter, and returns the formatted text WITHOUT saving', async () => {
    const doc = textDoc('/repo/a.ts', 'const a = 1;\n');
    workspace.openTextDocument.mockResolvedValue(doc);
    commands.executeCommand.mockResolvedValue([{ range: {}, newText: 'formatted' }]);

    const result = await new EditorService().format('/repo/a.ts', 'const a=1');
    expect(workspace.applyEdit).toHaveBeenCalledTimes(2);
    expect(doc.save).not.toHaveBeenCalled();
    expect(result.content).toBe('const a = 1;\n');
  });

  it('hover concatenates the provider markdown values at a position', async () => {
    commands.executeCommand.mockResolvedValue([
      { contents: [{ value: '```ts\nconst a: number\n```' }, 'the answer'] }
    ]);
    const hover = await new EditorService().hover('/repo/a.ts', 3, 6);
    expect(hover).toEqual({
      path: '/repo/a.ts',
      line: 3,
      character: 6,
      contents: '```ts\nconst a: number\n```\n\nthe answer'
    });
  });

  it('hover returns empty contents when nothing answers', async () => {
    commands.executeCommand.mockResolvedValue(undefined);
    expect((await new EditorService().hover('/repo/a.ts', 0, 0)).contents).toBe('');
  });

  it('completions applies content, maps items to {label,insertText,type,detail}, echoes requestId', async () => {
    workspace.openTextDocument.mockResolvedValue(textDoc('/repo/a.ts', ''));
    commands.executeCommand.mockResolvedValue({
      items: [
        { label: 'map', insertText: 'map', kind: CompletionItemKind.Method, detail: '(method) map' },
        { label: 'length', kind: CompletionItemKind.Property }
      ]
    });
    const result = await new EditorService().completions({
      path: '/repo/a.ts',
      content: 'arr.',
      line: 0,
      character: 4,
      requestId: 7
    });
    expect(workspace.applyEdit).toHaveBeenCalledOnce();
    expect(result).toEqual({
      path: '/repo/a.ts',
      requestId: 7,
      items: [
        { label: 'map', insertText: 'map', type: 'method', detail: '(method) map' },
        { label: 'length', insertText: 'length', type: 'property', detail: '' }
      ]
    });
  });

  it('signature returns the active signature label + parameter (sliced from a range label)', async () => {
    workspace.openTextDocument.mockResolvedValue(textDoc('/repo/a.ts', ''));
    commands.executeCommand.mockResolvedValue({
      signatures: [{ label: 'add(a: number, b: number)', parameters: [{ label: [4, 13] }, { label: [15, 24] }], documentation: 'adds' }],
      activeSignature: 0,
      activeParameter: 1
    });
    const sig = await new EditorService().signature({ path: '/repo/a.ts', content: 'add(1,', line: 0, character: 6 });
    expect(sig).toEqual({
      path: '/repo/a.ts',
      label: 'add(a: number, b: number)',
      activeParameter: 'b: number',
      documentation: 'adds'
    });
  });

  it('signature is empty when no provider answers', async () => {
    workspace.openTextDocument.mockResolvedValue(textDoc('/repo/a.ts', ''));
    commands.executeCommand.mockResolvedValue(undefined);
    expect(await new EditorService().signature({ path: '/repo/a.ts', content: '', line: 0, character: 0 })).toEqual({
      path: '/repo/a.ts',
      label: '',
      activeParameter: '',
      documentation: ''
    });
  });
});
