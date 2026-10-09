import { DIFF_HUNK_GLYPH, DIFF_HUNK_MSG } from '../constants/diff.constants';

export const DIFF_HUNKS_JS = `
  var HunkSpacer = class extends CM.GutterMarker {
    toDOM() { var el = document.createElement('div'); el.className = 'hunk-spacer'; return el; }
  };
  var spacer = new HunkSpacer();

  function hunkButton(type, chunk) {
    var isStage = type === '${DIFF_HUNK_MSG.STAGE}';
    var el = document.createElement('div');
    el.className = 'hunk-btn ' + (isStage ? 'hunk-stage' : 'hunk-revert');
    el.textContent = isStage ? '${DIFF_HUNK_GLYPH.STAGE}' : '${DIFF_HUNK_GLYPH.REVERT}';
    el.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      post({ type: type, fromA: chunk.fromA, toA: chunk.toA, fromB: chunk.fromB, toB: chunk.toB });
    });
    return el;
  }

  var HunkMarker = class extends CM.GutterMarker {
    constructor(chunk) { super(); this.chunk = chunk; }
    toDOM() {
      var wrap = document.createElement('div');
      wrap.className = 'hunk-actions';
      wrap.appendChild(hunkButton('${DIFF_HUNK_MSG.STAGE}', this.chunk));
      wrap.appendChild(hunkButton('${DIFF_HUNK_MSG.REVERT}', this.chunk));
      return wrap;
    }
  };

  function hunkMarkers(ev) {
    var data = CM.getChunks(ev.state);
    if (!data || !data.chunks.length) { return CM.RangeSet.empty; }
    var ranges = [];
    var seen = {};
    for (var i = 0; i < data.chunks.length; i++) {
      var chunk = data.chunks[i];
      var at = ev.state.doc.lineAt(Math.min(chunk.fromB, ev.state.doc.length)).from;
      if (seen[at]) { continue; }
      seen[at] = true;
      ranges.push(new HunkMarker(chunk).range(at));
    }
    return CM.RangeSet.of(ranges, true);
  }

  function hunkGutter(active) {
    return CM.gutter({
      class: 'cm-hunkGutter',
      initialSpacer: function () { return spacer; },
      markers: function (ev) { return active ? hunkMarkers(ev) : CM.RangeSet.empty; }
    });
  }

  function hunkExtension(active) {
    return cfg.staged ? [] : [hunkGutter(active)];
  }
`;
