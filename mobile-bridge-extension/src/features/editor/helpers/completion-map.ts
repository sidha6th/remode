import * as vscode from 'vscode';
import { EditorCompletionItem, EditorSignaturePayload } from '../types/editor.types';

function completionType(kind: vscode.CompletionItemKind | undefined): string {
  switch (kind) {
    case vscode.CompletionItemKind.Method:
      return 'method';
    case vscode.CompletionItemKind.Function:
    case vscode.CompletionItemKind.Constructor:
      return 'function';
    case vscode.CompletionItemKind.Field:
    case vscode.CompletionItemKind.Property:
      return 'property';
    case vscode.CompletionItemKind.Variable:
      return 'variable';
    case vscode.CompletionItemKind.Class:
    case vscode.CompletionItemKind.Struct:
      return 'class';
    case vscode.CompletionItemKind.Interface:
      return 'interface';
    case vscode.CompletionItemKind.Module:
      return 'namespace';
    case vscode.CompletionItemKind.Enum:
    case vscode.CompletionItemKind.EnumMember:
      return 'enum';
    case vscode.CompletionItemKind.Keyword:
      return 'keyword';
    case vscode.CompletionItemKind.Constant:
      return 'constant';
    case vscode.CompletionItemKind.TypeParameter:
      return 'type';
    default:
      return 'text';
  }
}

function markup(value: string | vscode.MarkdownString | undefined): string {
  if (typeof value === 'string') {
    return value;
  }
  return value && typeof value.value === 'string' ? value.value : '';
}

export function toCompletion(item: vscode.CompletionItem): EditorCompletionItem {
  const label = typeof item.label === 'string' ? item.label : item.label.label;
  const insertText = typeof item.insertText === 'string' ? item.insertText : label;
  const detail = typeof item.detail === 'string' ? item.detail : '';
  return { label, insertText, type: completionType(item.kind), detail };
}

export function signaturePayload(path: string, help: vscode.SignatureHelp | undefined): EditorSignaturePayload {
  const empty = { path, label: '', activeParameter: '', documentation: '' };
  if (!help || help.signatures.length === 0) {
    return empty;
  }
  const signature = help.signatures[help.activeSignature] ?? help.signatures[0];
  const parameter = signature.parameters[help.activeParameter ?? signature.activeParameter ?? 0];
  const activeParameter =
    parameter === undefined
      ? ''
      : typeof parameter.label === 'string'
        ? parameter.label
        : signature.label.slice(parameter.label[0], parameter.label[1]);
  return { path, label: signature.label, activeParameter, documentation: markup(signature.documentation) };
}
