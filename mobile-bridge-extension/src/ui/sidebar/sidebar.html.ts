import * as vscode from 'vscode';
import { generateNonce } from '../../common/utils';
import { SIDEBAR } from './sidebar.constants';

export function buildSidebarHtml(webview: vscode.Webview, extensionUri: vscode.Uri): string {
  const scriptUri = webview.asWebviewUri(
    vscode.Uri.joinPath(extensionUri, SIDEBAR.WEBVIEW_DIR, SIDEBAR.SCRIPT)
  );
  const styleUri = webview.asWebviewUri(
    vscode.Uri.joinPath(extensionUri, SIDEBAR.WEBVIEW_DIR, SIDEBAR.STYLE)
  );
  const nonce = generateNonce();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource}; script-src 'nonce-${nonce}';" />
  <link href="${styleUri}" rel="stylesheet" />
  <title>Mobile Bridge</title>
</head>
<body>
  <div id="app"></div>
  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
}
