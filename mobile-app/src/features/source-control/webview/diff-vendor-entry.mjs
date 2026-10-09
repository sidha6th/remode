import { EditorView, lineNumbers, gutter, GutterMarker } from '@codemirror/view';
import { EditorState, RangeSet } from '@codemirror/state';
import { MergeView, unifiedMergeView, getChunks } from '@codemirror/merge';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { javascript } from '@codemirror/lang-javascript';
import { json } from '@codemirror/lang-json';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { markdown } from '@codemirror/lang-markdown';
import { python } from '@codemirror/lang-python';

window.CM = {
  EditorView,
  EditorState,
  MergeView,
  unifiedMergeView,
  getChunks,
  lineNumbers,
  gutter,
  GutterMarker,
  RangeSet,
  HighlightStyle,
  syntaxHighlighting,
  tags,
  languages: { javascript, json, html, css, markdown, python }
};
