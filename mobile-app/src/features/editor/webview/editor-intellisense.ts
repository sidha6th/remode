import { EDITOR_MSG } from '../constants/editor.constants';

export const EDITOR_INTELLISENSE_JS = `
  var completionSeq = 0;
  var completionPending = {};

  function completionSource(context) {
    var word = context.matchBefore(/[\\w$]*/);
    var prev = context.pos > 0 ? context.state.doc.sliceString(context.pos - 1, context.pos) : '';
    if (!context.explicit && (!word || (word.from === word.to && prev !== '.'))) { return null; }
    var doc = context.state.doc;
    var line = doc.lineAt(context.pos);
    var id = ++completionSeq;
    return new Promise(function (resolve) {
      completionPending[id] = function (items) {
        resolve({
          from: word ? word.from : context.pos,
          options: items.map(function (it) {
            return { label: it.label, apply: it.insertText, type: it.type, detail: it.detail };
          })
        });
      };
      post({
        type: '${EDITOR_MSG.COMPLETIONS}',
        path: current,
        requestId: id,
        content: doc.toString(),
        line: line.number - 1,
        character: context.pos - line.from
      });
    });
  }

  function applyCompletions(command) {
    var resolve = completionPending[command.requestId];
    if (resolve) { delete completionPending[command.requestId]; resolve(command.items || []); }
  }

  function requestSignature() {
    if (!view) { return; }
    var pos = view.state.selection.main.head;
    var line = view.state.doc.lineAt(pos);
    post({
      type: '${EDITOR_MSG.SIGNATURE}',
      path: current,
      content: view.state.doc.toString(),
      line: line.number - 1,
      character: pos - line.from
    });
  }

  function signatureProbe(update) {
    var inserted = '';
    update.changes.iterChanges(function (fromA, toA, fromB, toB, ins) { inserted += ins.toString(); });
    if (/[(,]/.test(inserted)) { requestSignature(); }
    else if (inserted.indexOf(')') >= 0) { post({ type: '${EDITOR_MSG.SIGNATURE_CLEAR}', path: current }); }
  }
`;
