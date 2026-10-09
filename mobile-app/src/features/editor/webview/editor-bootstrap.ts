import { EDITOR_CMD, EDITOR_MSG } from '../constants/editor.constants';
import { EDITOR_TOKENS_JS } from './editor-tokens-deco';
import { EDITOR_HIGHLIGHTS_JS } from './editor-highlights-deco';
import { EDITOR_INTELLISENSE_JS } from './editor-intellisense';

export const EDITOR_BOOTSTRAP_JS = `
(function () {
  var CM = window.CMED;
  var cfg = window.EDITOR_CONFIG;
  var root = document.getElementById('root');
  var view = null;
  var current = '';
  var dirty = false;

  function post(message) {
    if (window.ReactNativeWebView) { window.ReactNativeWebView.postMessage(JSON.stringify(message)); }
  }

  function languageFor(path) {
    var dot = path.lastIndexOf('.');
    var key = dot < 0 ? null : cfg.languages[path.slice(dot + 1).toLowerCase()];
    var factory = key ? CM.languages[key] : null;
    return factory ? factory() : null;
  }

  var highlight = CM.syntaxHighlighting(CM.HighlightStyle.define(cfg.highlight.map(function (rule) {
    return { tag: rule.tags.map(function (name) { return CM.tags[name]; }).filter(Boolean), color: rule.color };
  })));

${EDITOR_TOKENS_JS}
${EDITOR_HIGHLIGHTS_JS}
${EDITOR_INTELLISENSE_JS}

  function onDocChanged() {
    if (dirty) { return; }
    dirty = true;
    post({ type: '${EDITOR_MSG.DIRTY}', path: current });
  }

  function extensions() {
    return [
      CM.lineNumbers(),
      CM.highlightActiveLine(),
      CM.highlightActiveLineGutter(),
      CM.drawSelection(),
      CM.dropCursor(),
      CM.history(),
      CM.indentOnInput(),
      CM.bracketMatching(),
      highlight,
      tokenField,
      highlightField,
      CM.autocompletion({ override: [completionSource], activateOnTyping: true, maxRenderedOptions: 50 }),
      CM.EditorView.theme(cfg.theme, { dark: true }),
      CM.keymap.of(CM.defaultKeymap.concat(CM.historyKeymap).concat(CM.completionKeymap).concat([CM.indentWithTab])),
      CM.EditorView.updateListener.of(function (update) { if (update.docChanged) { onDocChanged(); signatureProbe(update); } }),
      languageFor(current)
    ].filter(Boolean);
  }

  function load(path, text) {
    current = path;
    dirty = false;
    if (view) { view.destroy(); }
    view = new CM.EditorView({ doc: text, extensions: extensions(), parent: root });
    post({ type: '${EDITOR_MSG.READY}', path: path });
  }

  function requestText(intent) {
    post({ type: '${EDITOR_MSG.TEXT}', path: current, text: view ? view.state.doc.toString() : '', intent: intent });
  }

  function revealLine(line, from, to) {
    if (!view) { return; }
    var target = Math.min(Math.max(line, 1), view.state.doc.lines);
    var lineObj = view.state.doc.line(target);
    var anchor = from === undefined ? lineObj.from : Math.min(lineObj.from + from, lineObj.to);
    var head = to === undefined ? anchor : Math.min(lineObj.from + to, lineObj.to);
    view.dispatch({ selection: { anchor: anchor, head: head }, scrollIntoView: true });
  }

  function onCommand(raw) {
    try {
      var command = JSON.parse(raw);
      if (command.type === '${EDITOR_CMD.LOAD}') { load(command.path, command.text); return; }
      if (command.type === '${EDITOR_CMD.TOKENS}') { applyTokens(command); return; }
      if (command.type === '${EDITOR_CMD.HIGHLIGHTS}') { applyHighlights(command); return; }
      if (command.type === '${EDITOR_CMD.COMPLETIONS_RESULT}') { applyCompletions(command); return; }
      if (command.type === '${EDITOR_CMD.REVEAL}') { revealLine(command.line, command.from, command.to); return; }
      if (command.type === '${EDITOR_CMD.REQUEST_TEXT}') { requestText(command.intent); }
    } catch (e) {}
  }

  root.addEventListener('contextmenu', function (e) {
    e.preventDefault();
    if (!view) { return; }
    var pos = view.posAtCoords({ x: e.clientX, y: e.clientY });
    if (pos == null) { return; }
    var line = view.state.doc.lineAt(pos);
    post({ type: '${EDITOR_MSG.HOVER}', path: current, line: line.number - 1, character: pos - line.from });
  });

  document.addEventListener('message', function (e) { onCommand(e.data); });
  window.addEventListener('message', function (e) { onCommand(e.data); });
  load(cfg.initial.path, cfg.initial.text);
})();
`;
