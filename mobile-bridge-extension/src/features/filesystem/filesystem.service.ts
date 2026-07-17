import * as vscode from 'vscode';
import { BaseService } from '../../common/core';
import { IGNORED_PREFIXES } from './constants/filesystem.constants';
import { FileNode } from './types/filesystem.types';

export class FileSystemService extends BaseService {
  async tree(root?: string): Promise<FileNode[]> {
    const base = root ? vscode.Uri.file(root) : vscode.workspace.workspaceFolders?.[0]?.uri;
    if (!base) {
      return [];
    }
    const entries = await vscode.workspace.fs.readDirectory(base);
    return entries
      .filter(([name]) => !this.isIgnored(name))
      .map(([name, type]) => ({
        name,
        path: vscode.Uri.joinPath(base, name).fsPath,
        type: type === vscode.FileType.Directory ? 'directory' : 'file'
      }));
  }

  async read(path: string): Promise<string> {
    const bytes = await vscode.workspace.fs.readFile(vscode.Uri.file(path));
    return Buffer.from(bytes).toString('utf8');
  }

  private isIgnored(name: string): boolean {
    return IGNORED_PREFIXES.some((prefix) => name.startsWith(prefix));
  }
}
