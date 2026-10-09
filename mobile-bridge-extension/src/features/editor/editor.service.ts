import * as vscode from 'vscode';
import * as path from 'path';
import { BaseService } from '../../common/core';
import { EDITOR_COMMANDS, EDITOR_COMPLETION, EDITOR_CONFIG } from './constants/editor.constants';
import {
  classifyBytes,
  dedupeEditors,
  hoverText,
  RawTab,
  signaturePayload,
  toCompletion
} from './helpers';
import { ContentClass } from './helpers/content-guard';
import {
  EditorCompletionsPayload,
  EditorCompletionsRequest,
  EditorContent,
  EditorHoverPayload,
  EditorSignaturePayload,
  EditorSignatureRequest,
  EditorSummary,
  EditorTokensPayload
} from './types/editor.types';

export class EditorService extends BaseService {
  listOpenEditors(): EditorSummary[] {
    const tabs: RawTab[] = [];
    for (const group of vscode.window.tabGroups.all) {
      for (const tab of group.tabs) {
        if (tab.input instanceof vscode.TabInputText) {
          const fsPath = tab.input.uri.fsPath;
          tabs.push({ path: fsPath, name: path.basename(fsPath), active: tab.isActive });
        }
      }
    }
    return dedupeEditors(tabs, this.dirtyPaths());
  }

  async open(filePath: string): Promise<EditorContent> {
    const uri = vscode.Uri.file(filePath);
    const cls = classifyBytes(Buffer.from(await vscode.workspace.fs.readFile(uri)));
    if (cls.binary || cls.tooLarge) {
      return this.emptyContent(filePath, cls);
    }
    const doc = await vscode.workspace.openTextDocument(uri);
    await vscode.window.showTextDocument(doc, { preview: false });
    return this.toContent(doc);
  }

  async semanticTokens(filePath: string): Promise<EditorTokensPayload> {
    const uri = vscode.Uri.file(filePath);
    const legend = await vscode.commands.executeCommand<vscode.SemanticTokensLegend | undefined>(
      EDITOR_COMMANDS.SEMANTIC_LEGEND,
      uri
    );
    const tokens = await vscode.commands.executeCommand<vscode.SemanticTokens | undefined>(
      EDITOR_COMMANDS.SEMANTIC_TOKENS,
      uri
    );
    if (!legend || !tokens) {
      return { path: filePath, tokenTypes: [], data: [] };
    }
    return { path: filePath, tokenTypes: legend.tokenTypes, data: Array.from(tokens.data) };
  }

  async focus(filePath: string): Promise<void> {
    await vscode.window.showTextDocument(vscode.Uri.file(filePath), { preview: false });
  }

  async close(filePath: string): Promise<EditorSummary[]> {
    const tab = this.findTab(filePath);
    if (tab) {
      await vscode.window.tabGroups.close(tab);
    }
    return this.listOpenEditors();
  }

  async save(filePath: string, content: string): Promise<EditorContent> {
    const uri = vscode.Uri.file(filePath);
    const doc = await vscode.workspace.openTextDocument(uri);
    await this.replaceAll(uri, doc, content);
    await doc.save();
    return this.toContent(doc);
  }

  async format(filePath: string, content: string): Promise<EditorContent> {
    const uri = vscode.Uri.file(filePath);
    const doc = await vscode.workspace.openTextDocument(uri);
    await this.replaceAll(uri, doc, content);
    const edits = await vscode.commands.executeCommand<vscode.TextEdit[] | undefined>(
      EDITOR_COMMANDS.FORMAT,
      uri,
      this.formatOptions(uri)
    );
    if (edits && edits.length > 0) {
      const formatted = new vscode.WorkspaceEdit();
      formatted.set(uri, edits);
      await vscode.workspace.applyEdit(formatted);
    }
    return this.toContent(doc);
  }

  async hover(filePath: string, line: number, character: number): Promise<EditorHoverPayload> {
    const hovers = await vscode.commands.executeCommand<vscode.Hover[] | undefined>(
      EDITOR_COMMANDS.HOVER,
      vscode.Uri.file(filePath),
      new vscode.Position(line, character)
    );
    return { path: filePath, line, character, contents: hoverText(hovers ?? []) };
  }

  async completions(request: EditorCompletionsRequest): Promise<EditorCompletionsPayload> {
    const uri = vscode.Uri.file(request.path);
    const doc = await vscode.workspace.openTextDocument(uri);
    await this.replaceAll(uri, doc, request.content);
    const list = await vscode.commands.executeCommand<vscode.CompletionList | undefined>(
      EDITOR_COMMANDS.COMPLETIONS,
      uri,
      new vscode.Position(request.line, request.character)
    );
    const items = (list?.items ?? []).slice(0, EDITOR_COMPLETION.MAX_ITEMS).map(toCompletion);
    return { path: request.path, requestId: request.requestId, items };
  }

  async signature(request: EditorSignatureRequest): Promise<EditorSignaturePayload> {
    const uri = vscode.Uri.file(request.path);
    const doc = await vscode.workspace.openTextDocument(uri);
    await this.replaceAll(uri, doc, request.content);
    const help = await vscode.commands.executeCommand<vscode.SignatureHelp | undefined>(
      EDITOR_COMMANDS.SIGNATURE,
      uri,
      new vscode.Position(request.line, request.character)
    );
    return signaturePayload(request.path, help);
  }

  private async replaceAll(uri: vscode.Uri, doc: vscode.TextDocument, content: string): Promise<void> {
    const edit = new vscode.WorkspaceEdit();
    edit.replace(uri, new vscode.Range(doc.positionAt(0), doc.positionAt(doc.getText().length)), content);
    await vscode.workspace.applyEdit(edit);
  }

  private formatOptions(uri: vscode.Uri): vscode.FormattingOptions {
    const config = vscode.workspace.getConfiguration(EDITOR_CONFIG.SECTION, uri);
    return {
      tabSize: config.get<number>(EDITOR_CONFIG.TAB_SIZE, EDITOR_CONFIG.DEFAULT_TAB_SIZE),
      insertSpaces: config.get<boolean>(EDITOR_CONFIG.INSERT_SPACES, true)
    };
  }

  private dirtyPaths(): Set<string> {
    const dirty = new Set<string>();
    for (const doc of vscode.workspace.textDocuments) {
      if (doc.isDirty) {
        dirty.add(doc.uri.fsPath);
      }
    }
    return dirty;
  }

  private findTab(filePath: string): vscode.Tab | undefined {
    for (const group of vscode.window.tabGroups.all) {
      for (const tab of group.tabs) {
        if (tab.input instanceof vscode.TabInputText && tab.input.uri.fsPath === filePath) {
          return tab;
        }
      }
    }
    return undefined;
  }

  private toContent(doc: vscode.TextDocument): EditorContent {
    return {
      path: doc.uri.fsPath,
      name: path.basename(doc.uri.fsPath),
      content: doc.getText(),
      languageId: doc.languageId,
      binary: false,
      tooLarge: false
    };
  }

  private emptyContent(filePath: string, cls: ContentClass): EditorContent {
    return {
      path: filePath,
      name: path.basename(filePath),
      content: '',
      languageId: '',
      binary: cls.binary,
      tooLarge: cls.tooLarge
    };
  }
}
