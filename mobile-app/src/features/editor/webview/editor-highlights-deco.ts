export const EDITOR_HIGHLIGHTS_JS = `
  var setHighlights = CM.StateEffect.define();
  var highlightField = CM.StateField.define({
    create: function () { return CM.Decoration.none; },
    update: function (deco, tr) {
      for (var i = 0; i < tr.effects.length; i++) {
        if (tr.effects[i].is(setHighlights)) { return tr.effects[i].value; }
      }
      return tr.docChanged ? deco.map(tr.changes) : deco;
    },
    provide: function (field) { return CM.EditorView.decorations.from(field); }
  });

  function buildHighlights(ranges) {
    var doc = view.state.doc, marks = [];
    for (var i = 0; i < ranges.length; i++) {
      var r = ranges[i];
      if (r.line < 1 || r.line > doc.lines) { continue; }
      var lineObj = doc.line(r.line);
      var from = Math.min(lineObj.from + r.from, lineObj.to);
      var to = Math.min(lineObj.from + r.to, lineObj.to);
      if (from < to) {
        marks.push(CM.Decoration.mark({ attributes: { style: 'background-color:' + cfg.searchHighlight } }).range(from, to));
      }
    }
    return CM.Decoration.set(marks, true);
  }

  function applyHighlights(command) {
    if (!view) { return; }
    view.dispatch({ effects: setHighlights.of(buildHighlights(command.ranges || [])) });
  }
`;
