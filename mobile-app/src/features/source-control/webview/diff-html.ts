import { theme } from '../../../common/theme';
import { GitContentPayload } from '../../../common/types';
import {
  DIFF_GUTTER_MIN_DIGITS,
  DIFF_HUNK,
  DIFF_NEWLINE,
  DIFF_OVERVIEW,
  DIFF_ROOT_SINGLE,
  DiffViewMode
} from '../constants/diff.constants';
import { DIFF_BOOTSTRAP_JS } from './diff-bootstrap';
import {
  DIFF_HIGHLIGHT,
  DIFF_INLINE_THEME,
  DIFF_MODIFIED_THEME,
  DIFF_ORIGINAL_THEME,
  languageByExtension
} from './diff-theme';
import { DIFF_VENDOR_JS } from './diff-vendor.generated';

const CSP = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';";

const PAGE_STYLE =
  `html,body,#root{height:100%;margin:0;background:${theme.color.bg};}` +
  `#root{overflow:hidden;padding-right:${DIFF_OVERVIEW.WIDTH}px;box-sizing:border-box;}` +
  `#overview{position:absolute;top:0;right:0;width:${DIFF_OVERVIEW.WIDTH}px;height:100%;z-index:5;}` +
  'div.diff-overview-mark{position:absolute;right:0;width:100%;cursor:pointer;opacity:0.85;}' +
  `div.diff-overview-mark.added{background:${theme.diff.gutterInserted};}` +
  `div.diff-overview-mark.removed{background:${theme.diff.gutterRemoved};}` +
  `.cm-hunkGutter .cm-gutterElement{min-width:${DIFF_HUNK.GUTTER_WIDTH}px;overflow:visible;}` +
  `.hunk-spacer{width:${DIFF_HUNK.GUTTER_WIDTH}px;height:1px;}` +
  `.hunk-actions{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${DIFF_HUNK.GAP}px;height:100%;overflow:visible;}` +
  `.hunk-btn{box-sizing:border-box;flex:none;width:${DIFF_HUNK.SIZE}px;height:${DIFF_HUNK.SIZE}px;display:flex;align-items:center;justify-content:center;` +
  `color:${theme.color.textPrimary};border-radius:${theme.radius.sm}px;font-weight:${theme.font.weightMedium};` +
  `font-size:${theme.font.body}px;cursor:pointer;line-height:1;}` +
  `.hunk-stage{background:${theme.diff.gutterInserted};}` +
  `.hunk-revert{background:${theme.color.surfaceAlt};border:${theme.layout.hairline}px solid ${theme.color.border};}` +
  '#root.inline .cm-editor{height:100%;}' +
  `#root.${DIFF_ROOT_SINGLE}{padding-right:0;}` +
  `#root.${DIFF_ROOT_SINGLE} .cm-editor{height:100%;}` +
  `#root.${DIFF_ROOT_SINGLE} .cm-scroller{overflow:auto;}` +
  '.cm-mergeView,.cm-mergeViewEditors{height:100%;}' +
  '#root.stacked .cm-mergeView{overflow-y:visible;display:flex;flex-direction:column;}' +
  '#root.stacked .cm-mergeViewEditors{display:flex;flex-direction:column;align-items:stretch;}' +
  `#root.stacked .cm-mergeViewEditor{flex:1 1 50%;min-height:0;overflow:hidden;border-bottom:${theme.layout.hairline}px solid ${theme.color.border};}` +
  '#root.stacked .cm-mergeView .cm-mergeViewEditor .cm-editor{height:100%!important;overflow-y:hidden!important;}' +
  '#root.stacked .cm-mergeView .cm-mergeViewEditor .cm-scroller{height:100%!important;overflow:auto!important;}' +
  '.cm-scroller::-webkit-scrollbar{width:0;height:0;display:none;}';

function lineCount(text: string): number {
  return text.length === 0 ? 1 : text.split(DIFF_NEWLINE).length;
}

function gutterDigits(content: GitContentPayload): number {
  const maxLines = Math.max(lineCount(content.original.text), lineCount(content.modified.text));
  return Math.max(DIFF_GUTTER_MIN_DIGITS, String(maxLines).length);
}

function configScript(content: GitContentPayload, mode: DiffViewMode): string {
  return `window.DIFF_CONFIG = ${JSON.stringify({
    inlineTheme: DIFF_INLINE_THEME,
    originalTheme: DIFF_ORIGINAL_THEME,
    modifiedTheme: DIFF_MODIFIED_THEME,
    highlight: DIFF_HIGHLIGHT,
    languages: languageByExtension(),
    gutterDigits: gutterDigits(content),
    overviewMinPx: DIFF_OVERVIEW.MIN_PX,
    staged: content.staged,
    initial: {
      path: content.path,
      original: content.original.text,
      modified: content.modified.text,
      mode
    }
  })};`;
}

export function buildDiffHtml(content: GitContentPayload, mode: DiffViewMode): string {
  return [
    '<!doctype html><html><head><meta charset="utf-8" />',
    `<meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
    '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />',
    `<style>${PAGE_STYLE}</style>`,
    '</head><body><div id="root"></div><div id="overview"></div>',
    `<script>${DIFF_VENDOR_JS}</script>`,
    `<script>${configScript(content, mode)}</script>`,
    `<script>${DIFF_BOOTSTRAP_JS}</script>`,
    '</body></html>'
  ].join('');
}
