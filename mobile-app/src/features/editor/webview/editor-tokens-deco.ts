export const EDITOR_TOKENS_JS = `
  var setTokens = CM.StateEffect.define();
  var tokenField = CM.StateField.define({
    create: function () { return CM.Decoration.none; },
    update: function (deco, tr) {
      for (var i = 0; i < tr.effects.length; i++) {
        if (tr.effects[i].is(setTokens)) { return tr.effects[i].value; }
      }
      return tr.docChanged ? CM.Decoration.none : deco;
    },
    provide: function (field) { return CM.EditorView.decorations.from(field); }
  });

  function buildTokens(data, types) {
    var doc = view.state.doc, ranges = [], line = 0, ch = 0;
    for (var i = 0; i + 4 < data.length; i += 5) {
      var dLine = data[i], dChar = data[i + 1], len = data[i + 2];
      if (dLine > 0) { line += dLine; ch = dChar; } else { ch += dChar; }
      if (len <= 0 || line >= doc.lines) { continue; }
      var color = cfg.tokenColors[types[data[i + 3]]];
      if (!color) { continue; }
      var lineObj = doc.line(line + 1);
      var from = lineObj.from + ch, to = Math.min(from + len, lineObj.to);
      if (from < to) {
        ranges.push(CM.Decoration.mark({ attributes: { style: 'color:' + color } }).range(from, to));
      }
    }
    return CM.Decoration.set(ranges, true);
  }

  function applyTokens(command) {
    if (!view || command.path !== current) { return; }
    view.dispatch({ effects: setTokens.of(buildTokens(command.data, command.tokenTypes)) });
  }
`;
