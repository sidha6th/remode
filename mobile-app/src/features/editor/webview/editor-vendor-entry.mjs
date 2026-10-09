import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  drawSelection,
  dropCursor,
  Decoration
} from '@codemirror/view';
import { EditorState, StateField, StateEffect } from '@codemirror/state';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { autocompletion, completionKeymap } from '@codemirror/autocomplete';
import {
  syntaxHighlighting,
  HighlightStyle,
  indentOnInput,
  bracketMatching,
  foldGutter,
  StreamLanguage
} from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { javascript } from '@codemirror/lang-javascript';
import { json } from '@codemirror/lang-json';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { markdown } from '@codemirror/lang-markdown';
import { python } from '@codemirror/lang-python';
import { cpp } from '@codemirror/lang-cpp';
import { rust } from '@codemirror/lang-rust';
import { java } from '@codemirror/lang-java';
import { php } from '@codemirror/lang-php';
import { sql } from '@codemirror/lang-sql';
import { xml } from '@codemirror/lang-xml';
import { yaml } from '@codemirror/lang-yaml';
import { go } from '@codemirror/lang-go';
import { shell } from '@codemirror/legacy-modes/mode/shell';
import { ruby } from '@codemirror/legacy-modes/mode/ruby';
import { toml } from '@codemirror/legacy-modes/mode/toml';
import { dockerFile } from '@codemirror/legacy-modes/mode/dockerfile';
import { properties } from '@codemirror/legacy-modes/mode/properties';
import { swift } from '@codemirror/legacy-modes/mode/swift';
import { lua } from '@codemirror/legacy-modes/mode/lua';
import { perl } from '@codemirror/legacy-modes/mode/perl';
import { r } from '@codemirror/legacy-modes/mode/r';
import { kotlin, scala, csharp, objectiveC, dart } from '@codemirror/legacy-modes/mode/clike';

const stream = (mode) => () => StreamLanguage.define(mode);

window.CMED = {
  EditorView,
  EditorState,
  Decoration,
  StateField,
  StateEffect,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  drawSelection,
  dropCursor,
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
  autocompletion,
  completionKeymap,
  syntaxHighlighting,
  HighlightStyle,
  indentOnInput,
  bracketMatching,
  foldGutter,
  tags,
  languages: {
    javascript: () => javascript(),
    typescript: () => javascript({ typescript: true }),
    jsx: () => javascript({ jsx: true }),
    tsx: () => javascript({ typescript: true, jsx: true }),
    json: () => json(),
    html: () => html(),
    css: () => css(),
    markdown: () => markdown(),
    python: () => python(),
    cpp: () => cpp(),
    rust: () => rust(),
    java: () => java(),
    php: () => php(),
    sql: () => sql(),
    xml: () => xml(),
    yaml: () => yaml(),
    go: () => go(),
    shell: stream(shell),
    ruby: stream(ruby),
    toml: stream(toml),
    dockerfile: stream(dockerFile),
    properties: stream(properties),
    swift: stream(swift),
    lua: stream(lua),
    perl: stream(perl),
    r: stream(r),
    kotlin: stream(kotlin),
    scala: stream(scala),
    csharp: stream(csharp),
    objectivec: stream(objectiveC),
    dart: stream(dart)
  }
};
