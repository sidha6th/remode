import { beforeEach, describe, expect, it } from 'vitest';
import { FileSystemService } from '../../src/features/filesystem/filesystem.service';
import { FileType, fs, state, resetVscodeMock } from '../mocks/vscode';

describe('FileSystemService.tree', () => {
  beforeEach(() => resetVscodeMock());

  it('returns an empty list when there is no root and no workspace', async () => {
    fs.readDirectory.mockResolvedValue([]);
    expect(await new FileSystemService().tree()).toEqual([]);
  });

  it('maps entries to nodes and filters ignored paths', async () => {
    state.workspaceFolders = [{ uri: { fsPath: '/repo' } }];
    fs.readDirectory.mockResolvedValue([
      ['src', FileType.Directory],
      ['index.ts', FileType.File],
      ['.git', FileType.Directory],
      ['node_modules', FileType.Directory]
    ]);

    const nodes = await new FileSystemService().tree();
    expect(nodes).toEqual([
      { name: 'src', path: '/repo/src', type: 'directory' },
      { name: 'index.ts', path: '/repo/index.ts', type: 'file' }
    ]);
  });

  it('reads a directory rooted at the given path', async () => {
    fs.readDirectory.mockResolvedValue([['a.txt', FileType.File]]);
    const nodes = await new FileSystemService().tree('/custom');
    expect(fs.readDirectory).toHaveBeenCalledWith({ fsPath: '/custom', path: '/custom' });
    expect(nodes[0]).toEqual({ name: 'a.txt', path: '/custom/a.txt', type: 'file' });
  });
});

describe('FileSystemService.read', () => {
  beforeEach(() => resetVscodeMock());

  it('decodes file bytes as utf8', async () => {
    fs.readFile.mockResolvedValue(new TextEncoder().encode('hello world'));
    expect(await new FileSystemService().read('/repo/a.txt')).toBe('hello world');
    expect(fs.readFile).toHaveBeenCalledWith({ fsPath: '/repo/a.txt', path: '/repo/a.txt' });
  });
});
