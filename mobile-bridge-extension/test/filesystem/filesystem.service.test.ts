import { beforeEach, describe, expect, it } from 'vitest';
import { FileSystemService } from '../../src/features/filesystem/filesystem.service';
import { sortEntries } from '../../src/features/filesystem/helpers';
import { FileType, fs, state, resetVscodeMock } from '../mocks/vscode';

describe('FileSystemService.tree', () => {
  beforeEach(() => resetVscodeMock());

  it('returns an empty listing when there is no root and no workspace', async () => {
    fs.readDirectory.mockResolvedValue([]);
    expect(await new FileSystemService().tree()).toEqual({ dir: '', entries: [] });
  });

  it('returns the resolved dir + entries, filtering ignored paths', async () => {
    state.workspaceFolders = [{ uri: { fsPath: '/repo' } }];
    fs.readDirectory.mockResolvedValue([
      ['index.ts', FileType.File],
      ['src', FileType.Directory],
      ['.git', FileType.Directory],
      ['node_modules', FileType.Directory]
    ]);

    const tree = await new FileSystemService().tree();
    expect(tree.dir).toBe('/repo');
    expect(tree.entries).toEqual([
      { name: 'src', path: '/repo/src', type: 'directory' },
      { name: 'index.ts', path: '/repo/index.ts', type: 'file' }
    ]);
  });

  it('reads a directory rooted at the given path and echoes it as dir', async () => {
    fs.readDirectory.mockResolvedValue([['a.txt', FileType.File]]);
    const tree = await new FileSystemService().tree('/custom');
    expect(fs.readDirectory).toHaveBeenCalledWith({ fsPath: '/custom', path: '/custom' });
    expect(tree.dir).toBe('/custom');
    expect(tree.entries[0]).toEqual({ name: 'a.txt', path: '/custom/a.txt', type: 'file' });
  });
});

describe('sortEntries — VS Code default explorer order', () => {
  const node = (name: string, type: 'file' | 'directory') => ({ name, path: '/r/' + name, type });

  it('puts directories before files, regardless of name', () => {
    const sorted = sortEntries([node('zeta', 'directory'), node('alpha.ts', 'file'), node('beta', 'directory')]);
    expect(sorted.map((n) => n.name)).toEqual(['beta', 'zeta', 'alpha.ts']);
  });

  it('sorts names case-insensitively (base sensitivity), not ASCII', () => {
    const sorted = sortEntries([node('Zebra.ts', 'file'), node('apple.ts', 'file'), node('Banana.ts', 'file')]);
    expect(sorted.map((n) => n.name)).toEqual(['apple.ts', 'Banana.ts', 'Zebra.ts']);
  });

  it('sorts numbers naturally (2 before 10), not lexically', () => {
    const sorted = sortEntries([node('file10.ts', 'file'), node('file2.ts', 'file'), node('file1.ts', 'file')]);
    expect(sorted.map((n) => n.name)).toEqual(['file1.ts', 'file2.ts', 'file10.ts']);
  });

  it('breaks a case-only tie deterministically instead of leaving order undefined', () => {
    const sorted = sortEntries([node('README', 'file'), node('readme', 'file')]);
    expect(sorted.map((n) => n.name)).toEqual(['README', 'readme']);
  });
});

describe('FileSystemService.read — line pagination', () => {
  beforeEach(() => resetVscodeMock());

  const file = (text: string) => fs.readFile.mockResolvedValue(new TextEncoder().encode(text));

  it('returns the first page of lines with the total and eof=false when more remain', async () => {
    file('a\nb\nc\nd\ne');
    const page = await new FileSystemService().read('/repo/a.txt', 0, 2);
    expect(page).toEqual({
      path: '/repo/a.txt',
      lines: ['a', 'b'],
      offset: 0,
      total: 5,
      eof: false,
      binary: false,
      tooLarge: false
    });
    expect(fs.readFile).toHaveBeenCalledWith({ fsPath: '/repo/a.txt', path: '/repo/a.txt' });
  });

  it('slices from an offset and flags eof on the last page', async () => {
    file('a\nb\nc\nd\ne');
    const page = await new FileSystemService().read('/repo/a.txt', 4, 2);
    expect(page.lines).toEqual(['e']);
    expect(page.offset).toBe(4);
    expect(page.eof).toBe(true);
  });

  it('drops a single trailing newline instead of a phantom empty line, normalises CRLF', async () => {
    file('a\r\nb\r\n');
    const page = await new FileSystemService().read('/repo/a.txt', 0, 10);
    expect(page.lines).toEqual(['a', 'b']);
    expect(page.total).toBe(2);
    expect(page.eof).toBe(true);
  });

  it('marks a file with a NUL byte as binary and sends no lines', async () => {
    fs.readFile.mockResolvedValue(new Uint8Array([104, 0, 105]));
    const page = await new FileSystemService().read('/repo/bin', 0, 10);
    expect(page.binary).toBe(true);
    expect(page.lines).toEqual([]);
    expect(page.eof).toBe(true);
  });
});
