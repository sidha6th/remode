import { theme } from '../../../common/theme';
import { EditorContent } from '../../../common/types';
import { EDITOR_LANGUAGES, EDITOR_TOKEN_COLORS } from '../constants/editor.constants';
import { EDITOR_BOOTSTRAP_JS } from './editor-bootstrap';
import { EDITOR_HIGHLIGHT, EDITOR_THEME } from './editor-theme';
import { EDITOR_VENDOR_JS } from './editor-vendor.generated';

const CSP = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';";

const PAGE_STYLE =
  `html,body,#root{height:100%;margin:0;background:${theme.color.bg};}` +
  '#root{overflow:hidden;}' +
  '.cm-editor{height:100%;}' +
  '.cm-scroller{overflow:auto;}';

function configScript(content: EditorContent): string {
  return `window.EDITOR_CONFIG = ${JSON.stringify({
    theme: EDITOR_THEME,
    highlight: EDITOR_HIGHLIGHT,
    languages: EDITOR_LANGUAGES,
    tokenColors: EDITOR_TOKEN_COLORS,
    searchHighlight: theme.search.match,
    initial: { path: content.path, text: content.content }
  })};`;
}

export function buildEditorHtml(content: EditorContent): string {
  return [
    '<!doctype html><html><head><meta charset="utf-8" />',
    `<meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
    '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />',
    `<style>${PAGE_STYLE}</style>`,
    '</head><body><div id="root"></div>',
    `<script>${EDITOR_VENDOR_JS}</script>`,
    `<script>${configScript(content)}</script>`,
    `<script>${EDITOR_BOOTSTRAP_JS}</script>`,
    '</body></html>'
  ].join('');
}
