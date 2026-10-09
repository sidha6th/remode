import * as vscode from 'vscode';
import { BaseService } from '../../common/core';
import { FILE_NODE_TYPES, FILE_READ, IGNORED_PREFIXES } from './constants/filesystem.constants';
import { buildContentPage, sortEntries } from './helpers';
import { FileContentPayload, FileTreePayload } from './types/filesystem.types';

export class FileSystemService extends BaseService {
  async tree(root?: string): Promise<FileTreePayload> {
    const base = root ? vscode.Uri.file(root) : vscode.workspace.workspaceFolders?.[0]?.uri;
    if (!base) {
      return { dir: root ?? '', entries: [] };
    }
    const listed = await vscode.workspace.fs.readDirectory(base);
    const entries = listed
      .filter(([name]) => !this.isIgnored(name))
      .map(([name, type]) => ({
        name,
        path: vscode.Uri.joinPath(base, name).fsPath,
        type: type === vscode.FileType.Directory ? FILE_NODE_TYPES.DIRECTORY : FILE_NODE_TYPES.FILE
      }));
    return { dir: base.fsPath, entries: sortEntries(entries) };
  }

  async read(
    path: string,
    offset: number = 0,
    limit: number = FILE_READ.DEFAULT_LIMIT
  ): Promise<FileContentPayload> {
    const bytes = await vscode.workspace.fs.readFile(vscode.Uri.file(path));
    return buildContentPage(Buffer.from(bytes), path, offset, limit);
  }

  private isIgnored(name: string): boolean {
    return IGNORED_PREFIXES.some((prefix) => name.startsWith(prefix));
  }
}
