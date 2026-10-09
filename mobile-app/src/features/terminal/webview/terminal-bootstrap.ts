import {
  BRIDGE_COMMANDS,
  CHANNELS,
  SERVER_FRAME,
  SOCKET_EVENTS,
  TERMINAL_ACTIONS,
  TERMINAL_BUFFER,
  TERMINAL_EVENTS,
  TERMINAL_MOUSE,
  TERMINAL_RENDERER,
  TERMINAL_SCROLL,
  TERMINAL_VIEW
} from '../../../common/constants/protocol.constants';
import { SOCKET_FALLBACK_ERROR } from '../../connection/constants/socket.constants';

export const BOOTSTRAP_JS = `
(function () {
  var ws = null;
  var active = null;
  var activeWindow = undefined;
  var ctrlPending = false;
  var seq = 0;
  function nextId() {
    seq += 1;
    return 'm' + seq;
  }
  function post(message) {
    window.ReactNativeWebView.postMessage(JSON.stringify(message));
  }
  var term = new Terminal({
    fontFamily: window.TERM_THEME.fontFamily,
    fontSize: window.TERM_THEME.fontSize,
    theme: window.TERM_THEME.colors,
    cursorBlink: true,
    scrollback: ${TERMINAL_VIEW.CLIENT_SCROLLBACK},
    allowProposedApi: true
  });
  var fit = new FitAddon.FitAddon();
  term.loadAddon(fit);
  var root = document.getElementById('root');
  term.open(root);
  try {
    var webgl = new ${TERMINAL_RENDERER.WEBGL_GLOBAL}.${TERMINAL_RENDERER.WEBGL_GLOBAL}();
    webgl.onContextLoss(function () { webgl.dispose(); });
    term.loadAddon(webgl);
  } catch (err) {
  }
  fit.fit();

  var lastCols = 0;
  var lastRows = 0;
  var prevY = null;
  var posX = 0;
  var posY = 0;
  var wheelAcc = 0;
  var lineAcc = 0;
  var velocity = 0;
  var lastMoveAt = 0;
  var glide = null;
  var dragStarted = false;
  function onAlternate() {
    return term.buffer.active.type === '${TERMINAL_BUFFER.ALTERNATE}';
  }
  function isTui() {
    return onAlternate() && term.modes.mouseTrackingMode !== '${TERMINAL_MOUSE.NONE}';
  }
  function cellHeight() {
    var s = root.querySelector('.xterm-screen');
    return Math.max(1, (s ? s.clientHeight : root.clientHeight) / Math.max(1, term.rows));
  }
  function scrollViewport(dy) {
    lineAcc += dy;
    var ch = cellHeight();
    while (Math.abs(lineAcc) >= ch) {
      var dir = lineAcc < 0 ? -1 : 1;
      term.scrollLines(dir);
      lineAcc -= dir * ch;
    }
  }
  function forwardWheel(dy) {
    wheelAcc += dy;
    var target = document.elementFromPoint(posX, posY) || root;
    while (Math.abs(wheelAcc) >= ${TERMINAL_SCROLL.WHEEL_STEP_PX}) {
      var dir = wheelAcc < 0 ? -1 : 1;
      target.dispatchEvent(new WheelEvent('wheel', { deltaY: dir * ${TERMINAL_SCROLL.WHEEL_STEP_PX}, deltaMode: 0, clientX: posX, clientY: posY, bubbles: true, cancelable: true }));
      wheelAcc -= dir * ${TERMINAL_SCROLL.WHEEL_STEP_PX};
    }
  }
  function scrollBy(dy) {
    if (isTui()) { forwardWheel(dy); } else { scrollViewport(dy); }
  }
  function stopGlide() {
    if (glide !== null) { cancelAnimationFrame(glide); glide = null; }
  }
  function glideStep() {
    scrollViewport(velocity);
    velocity *= ${TERMINAL_SCROLL.GLIDE_DECAY};
    if (Math.abs(velocity) < ${TERMINAL_SCROLL.GLIDE_MIN_VELOCITY}) { glide = null; return; }
    glide = requestAnimationFrame(glideStep);
  }
  function endGesture() {
    prevY = null;
    if (dragStarted && !isTui() && Math.abs(velocity) >= ${TERMINAL_SCROLL.GLIDE_MIN_VELOCITY}) {
      stopGlide();
      glide = requestAnimationFrame(glideStep);
    }
  }
  document.addEventListener('touchstart', function (e) {
    var t0 = e.touches[0];
    prevY = t0.clientY;
    posX = t0.clientX;
    posY = t0.clientY;
    wheelAcc = 0;
    lineAcc = 0;
    dragStarted = false;
    if (!isTui()) { resize(); }
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (prevY === null) { return; }
    var t = e.touches[0];
    var dy = prevY - t.clientY;
    prevY = t.clientY;
    posX = t.clientX;
    posY = t.clientY;
    var now = performance.now();
    if (!dragStarted) {
      stopGlide();
      velocity = 0;
      dragStarted = true;
    } else {
      var dt = now - lastMoveAt;
      if (dt > 0) { velocity = velocity * (1 - ${TERMINAL_SCROLL.VELOCITY_SMOOTHING}) + (dy / dt * 16) * ${TERMINAL_SCROLL.VELOCITY_SMOOTHING}; }
    }
    lastMoveAt = now;
    scrollBy(dy);
  }, { passive: true });
  document.addEventListener('touchend', endGesture, { passive: true });
  document.addEventListener('touchcancel', endGesture, { passive: true });
  root.addEventListener('click', function () { term.focus(); });

  function sendRequest(channel, action, payload, window) {
    if (!ws || ws.readyState !== 1) { return null; }
    var id = nextId();
    ws.send(JSON.stringify({ id: id, channel: channel, action: action, payload: payload, window: window }));
    return id;
  }
  function sendTerminal(action, payload) {
    return sendRequest('${CHANNELS.TERMINAL}', action, payload, activeWindow);
  }
  function attach(sessionId) {
    sendTerminal('${TERMINAL_ACTIONS.ATTACH}', { sessionId: sessionId, cols: term.cols, rows: term.rows, lines: ${TERMINAL_VIEW.MAX_SCROLLBACK} });
  }
  function resize() {
    fit.fit();
    if (term.cols === lastCols && term.rows === lastRows) { return; }
    lastCols = term.cols;
    lastRows = term.rows;
    if (active) { sendTerminal('${TERMINAL_ACTIONS.RESIZE}', { sessionId: active, cols: term.cols, rows: term.rows }); }
  }

  term.onData(function (data) {
    if (active) { sendTerminal('${TERMINAL_ACTIONS.INPUT}', { sessionId: active, data: data }); }
  });
  term.attachCustomKeyEventHandler(function (e) {
    if (e.type === 'keydown' && ctrlPending && e.key.length === 1) {
      ctrlPending = false;
      var code = e.key.toUpperCase().charCodeAt(0) - 64;
      if (active && code > 0 && code < 27) {
        sendTerminal('${TERMINAL_ACTIONS.INPUT}', { sessionId: active, data: String.fromCharCode(code) });
        return false;
      }
    }
    return true;
  });

  function onTerminal(msg, p) {
    if (msg.event === '${TERMINAL_EVENTS.CREATED}') { post({ type: '${SOCKET_EVENTS.CREATED}', status: p.status, terminal: p.terminal, error: p.error, window: msg.window }); }
    else if (msg.event === '${TERMINAL_EVENTS.DATA}') {
      if (p.sessionId !== active) { return; }
      term.write(p.data);
    }
    else if (msg.event === '${TERMINAL_EVENTS.EXIT}') { post({ type: '${SOCKET_EVENTS.EXIT}', sessionId: p.sessionId, code: p.code, window: msg.window }); }
    else if (msg.event === '${TERMINAL_EVENTS.LIST}') { post({ type: '${TERMINAL_EVENTS.LIST}', sessions: p }); }
    else if (msg.event === '${SOCKET_EVENTS.ERROR}') { post({ type: '${SOCKET_EVENTS.ERROR}', message: msg.error || '${SOCKET_FALLBACK_ERROR}' }); }
  }
  function onServer(raw) {
    var msg;
    try { msg = JSON.parse(raw); } catch (err) { return; }
    if (msg.channel === '${CHANNELS.TERMINAL}') { onTerminal(msg, msg.payload || {}); return; }
    post({ type: '${SERVER_FRAME.TYPE}', channel: msg.channel, event: msg.event, payload: msg.payload, error: msg.error, window: msg.window });
  }

  var commands = {
    ['${BRIDGE_COMMANDS.CONNECT}']: function (c) {
      if (ws) { ws.close(); }
      ws = new ReconnectingWebSocket(c.url, [], { maxRetries: 0 });
      ws.onopen = function () { post({ type: '${SOCKET_EVENTS.STATUS}', connected: true }); };
      ws.onclose = function () { post({ type: '${SOCKET_EVENTS.STATUS}', connected: false }); };
      ws.onerror = function () { post({ type: '${SOCKET_EVENTS.ERROR}', message: '${SOCKET_FALLBACK_ERROR}' }); };
      ws.onmessage = function (ev) { onServer(ev.data); };
    },
    ['${BRIDGE_COMMANDS.DISCONNECT}']: function () { if (ws) { ws.close(); ws = null; } },
    ['${BRIDGE_COMMANDS.REQUEST}']: function (c) { sendRequest(c.channel, c.action, c.payload, c.window); },
    ['${BRIDGE_COMMANDS.CREATE}']: function (c) { fit.fit(); sendRequest('${CHANNELS.TERMINAL}', '${TERMINAL_ACTIONS.CREATE}', { cols: term.cols, rows: term.rows, name: c.name }, c.window); },
    ['${BRIDGE_COMMANDS.SWITCH}']: function (c) {
      active = c.sessionId;
      activeWindow = c.window;
      lastCols = 0;
      lastRows = 0;
      term.reset();
      term.focus();
      fit.fit();
      attach(c.sessionId);
    },
    ['${BRIDGE_COMMANDS.DETACH}']: function () {
      active = null;
      activeWindow = undefined;
    },
    ['${BRIDGE_COMMANDS.KILL}']: function (c) { sendTerminal('${TERMINAL_ACTIONS.KILL}', { sessionId: c.sessionId }); },
    ['${BRIDGE_COMMANDS.LIST}']: function () { sendTerminal('${TERMINAL_ACTIONS.LIST}', {}); },
    ['${BRIDGE_COMMANDS.INPUT}']: function (c) { if (active) { sendTerminal('${TERMINAL_ACTIONS.INPUT}', { sessionId: active, data: c.data }); } },
    ['${BRIDGE_COMMANDS.CTRL}']: function () { ctrlPending = true; term.focus(); },
    ['${BRIDGE_COMMANDS.FIT}']: function () { resize(); }
  };
  function onCommand(raw) {
    var c;
    try { c = JSON.parse(raw); } catch (err) { return; }
    if (commands[c.type]) { commands[c.type](c); }
  }
  document.addEventListener('message', function (e) { onCommand(e.data); });
  window.addEventListener('message', function (e) { onCommand(e.data); });
  if (window.ResizeObserver) {
    new ResizeObserver(function () { resize(); }).observe(root);
  }
  post({ type: '${SOCKET_EVENTS.READY}' });
})();
`;
