import { DIFF_VIEW_MODES } from '../constants/diff.constants';

export const DIFF_OVERVIEW_JS = `
  function primaryView() {
    if (isSingle()) { return view; }
    return state.mode === '${DIFF_VIEW_MODES.STACKED}' ? (view && view.b) : view;
  }

  function scrollPrimaryTo(top) {
    var ev = primaryView();
    if (!ev) { return; }
    ev.scrollDOM.scrollTop = Math.max(0, top - ev.scrollDOM.clientHeight / 2);
    ev.scrollDOM.dispatchEvent(new Event('scroll'));
  }

  function overviewMark(ev, chunk, total, docLen) {
    var top = ev.lineBlockAt(chunk.fromB).top;
    var end = chunk.toB > chunk.fromB ? ev.lineBlockAt(Math.min(chunk.endB, docLen)).bottom : top;
    var mark = document.createElement('div');
    mark.className = 'diff-overview-mark ' + (chunk.fromB === chunk.toB ? 'removed' : 'added');
    mark.style.top = (top / total * 100) + '%';
    mark.style.height = 'max(' + cfg.overviewMinPx + 'px, ' + ((end - top) / total * 100) + '%)';
    mark.addEventListener('click', function () { scrollPrimaryTo(top); });
    return mark;
  }

  function targetChunk(ev, pos) {
    var data = CM.getChunks(ev.state);
    if (!data || !data.chunks.length) { return null; }
    for (var i = 0; i < data.chunks.length; i++) {
      if (data.chunks[i].fromB >= pos) { return data.chunks[i]; }
    }
    return data.chunks[data.chunks.length - 1];
  }

  function focusChunk(pos) {
    if (pos === null || pos === undefined) { return; }
    var ev = primaryView();
    if (!ev) { return; }
    ev.requestMeasure({
      read: function () {
        var chunk = targetChunk(ev, pos);
        return chunk ? ev.lineBlockAt(Math.min(chunk.fromB, ev.state.doc.length)).top : null;
      },
      write: function (top) {
        if (top === null) { return; }
        ev.scrollDOM.scrollTop = Math.max(0, top - ev.scrollDOM.clientHeight / 2);
        ev.scrollDOM.dispatchEvent(new Event('scroll'));
      }
    });
  }

  function restoreScroll(top) {
    var ev = primaryView();
    if (!ev) { return; }
    ev.requestMeasure({
      read: function () { return Math.min(top, Math.max(0, ev.scrollDOM.scrollHeight - ev.scrollDOM.clientHeight)); },
      write: function (clamped) {
        ev.scrollDOM.scrollTop = clamped;
        ev.scrollDOM.dispatchEvent(new Event('scroll'));
      }
    });
  }

  function buildOverview() {
    overview.innerHTML = '';
    var ev = primaryView();
    if (!ev) { return; }
    var data = CM.getChunks(ev.state);
    if (!data || !data.chunks.length) { return; }
    var total = ev.contentHeight;
    var docLen = ev.state.doc.length;
    for (var i = 0; i < data.chunks.length; i++) {
      overview.appendChild(overviewMark(ev, data.chunks[i], total, docLen));
    }
  }
`;
