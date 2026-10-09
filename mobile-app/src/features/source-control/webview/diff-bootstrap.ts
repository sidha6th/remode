import { DIFF_COMMANDS } from '../constants/diff.constants';
import { DIFF_HUNKS_JS } from './diff-hunks';
import { DIFF_OVERVIEW_JS } from './diff-overview';
import { DIFF_RENDER_JS } from './diff-render';

export const DIFF_BOOTSTRAP_JS = `
(function () {
  var CM = window.CM;
  var cfg = window.DIFF_CONFIG;
  var root = document.getElementById('root');
  var overview = document.getElementById('overview');
  var state = cfg.initial;
  var view = null;
  var syncing = false;

  function post(message) {
    if (window.ReactNativeWebView) { window.ReactNativeWebView.postMessage(JSON.stringify(message)); }
  }

${DIFF_HUNKS_JS}
${DIFF_OVERVIEW_JS}
${DIFF_RENDER_JS}

  function onCommand(raw) {
    try {
      var command = JSON.parse(raw);
      if (command.type === '${DIFF_COMMANDS.MODE}' && command.mode !== state.mode) {
        state.mode = command.mode;
        render();
        return;
      }
      if (command.type === '${DIFF_COMMANDS.UPDATE}') {
        var keep = primaryView() ? primaryView().scrollDOM.scrollTop : 0;
        state.original = command.original;
        state.modified = command.modified;
        render();
        if (command.focusPos === null || command.focusPos === undefined) {
          restoreScroll(keep);
        } else {
          focusChunk(command.focusPos);
        }
      }
    } catch (e) {}
  }

  document.addEventListener('message', function (e) { onCommand(e.data); });
  window.addEventListener('message', function (e) { onCommand(e.data); });
  render();
})();
`;
