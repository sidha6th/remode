import { DIFF_COLLAPSE, DIFF_GUTTER_PAD, DIFF_ROOT_SINGLE, DIFF_VIEW_MODES } from '../constants/diff.constants';

export const DIFF_RENDER_JS = `
  function languageFor(path) {
    var dot = path.lastIndexOf('.');
    var name = dot < 0 ? null : cfg.languages[path.slice(dot + 1).toLowerCase()];
    var factory = name ? CM.languages[name] : null;
    return factory ? factory() : null;
  }

  var highlight = CM.syntaxHighlighting(CM.HighlightStyle.define(cfg.highlight.map(function (rule) {
    return {
      tag: rule.tags.map(function (name) { return CM.tags[name]; }).filter(Boolean),
      color: rule.color
    };
  })));

  var numbers = CM.lineNumbers({
    formatNumber: function (n) { return String(n).padStart(cfg.gutterDigits, '${DIFF_GUTTER_PAD}'); }
  });

  function base(themeSpec, hunkActive) {
    return [
      numbers,
      highlight,
      CM.EditorView.theme(themeSpec, { dark: true }),
      CM.EditorView.editable.of(false),
      languageFor(state.path)
    ].filter(Boolean).concat(hunkExtension(hunkActive));
  }

  var COLLAPSE = { margin: ${DIFF_COLLAPSE.MARGIN}, minSize: ${DIFF_COLLAPSE.MIN_SIZE} };

  function singleText() {
    if (state.original === '' && state.modified !== '') { return state.modified; }
    if (state.modified === '' && state.original !== '') { return state.original; }
    return null;
  }

  function isSingle() { return singleText() !== null; }

  function renderSingle(text) {
    view = new CM.EditorView({
      doc: text,
      extensions: base(cfg.inlineTheme, false),
      parent: root
    });
  }

  function renderInline() {
    view = new CM.EditorView({
      doc: state.modified,
      extensions: base(cfg.inlineTheme, true).concat([
        CM.unifiedMergeView({
          original: state.original,
          highlightChanges: true,
          gutter: true,
          syntaxHighlightDeletions: true,
          mergeControls: false,
          collapseUnchanged: COLLAPSE
        })
      ]),
      parent: root
    });
  }

  function sync(from, to) {
    from.addEventListener('scroll', function () {
      if (syncing) { return; }
      syncing = true;
      to.scrollTop = from.scrollTop;
      to.scrollLeft = from.scrollLeft;
      syncing = false;
    }, { passive: true });
  }

  function renderStacked() {
    view = new CM.MergeView({
      a: { doc: state.original, extensions: base(cfg.originalTheme, false) },
      b: { doc: state.modified, extensions: base(cfg.modifiedTheme, true) },
      parent: root,
      highlightChanges: true,
      gutter: true,
      collapseUnchanged: COLLAPSE
    });
    var scrollers = root.querySelectorAll('.cm-mergeViewEditor .cm-scroller');
    if (scrollers.length === 2) { sync(scrollers[0], scrollers[1]); sync(scrollers[1], scrollers[0]); }
  }

  function render() {
    if (view) { view.destroy(); view = null; }
    var single = singleText();
    if (single !== null) {
      root.className = '${DIFF_ROOT_SINGLE}';
      renderSingle(single);
    } else {
      root.className = state.mode;
      if (state.mode === '${DIFF_VIEW_MODES.STACKED}') { renderStacked(); } else { renderInline(); }
    }
    buildOverview();
  }
`;
