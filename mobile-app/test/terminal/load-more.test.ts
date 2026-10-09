import { BOOTSTRAP_JS } from '../../src/features/terminal/webview/terminal-bootstrap';
import {
  TERMINAL_ACTIONS,
  TERMINAL_BUFFER,
  TERMINAL_MOUSE,
  TERMINAL_RENDERER,
  TERMINAL_SCROLL,
  TERMINAL_VIEW
} from '../../src/common/constants/protocol.constants';

describe('terminal bootstrap — history load + xterm-native scroll', () => {
  it('loads the full server-side history on attach so a normal shell has content to scroll', () => {
    expect(BOOTSTRAP_JS).toContain(`lines: ${TERMINAL_VIEW.MAX_SCROLLBACK}`);
    expect(BOOTSTRAP_JS).toContain(`'${TERMINAL_ACTIONS.ATTACH}'`);
  });

  it('has no load-more pagination or onScroll re-render (removed patches)', () => {
    expect(BOOTSTRAP_JS).not.toContain('loadMore');
    expect(BOOTSTRAP_JS).not.toContain('term.onScroll');
  });

  it('gives real scrolling behaviour with a requestAnimationFrame momentum glide that decays and cancels on the next touch', () => {
    expect(BOOTSTRAP_JS).toContain('function glideStep()');
    expect(BOOTSTRAP_JS).toContain('requestAnimationFrame(glideStep)');
    expect(BOOTSTRAP_JS).toContain(`velocity *= ${TERMINAL_SCROLL.GLIDE_DECAY}`);
    expect(BOOTSTRAP_JS).toContain('cancelAnimationFrame(glide)');
  });

  it('scrolls a normal shell via xterm public scrollLines per cell-height (1:1), forwards a wheel only in mouse mode', () => {
    expect(BOOTSTRAP_JS).toContain(`term.modes.mouseTrackingMode !== '${TERMINAL_MOUSE.NONE}'`);
    expect(BOOTSTRAP_JS).toContain('function isTui()');
    expect(BOOTSTRAP_JS).toContain('term.scrollLines(dir)');
    expect(BOOTSTRAP_JS).toContain('function cellHeight()');
    expect(BOOTSTRAP_JS).toContain("new WheelEvent('wheel'");
    expect(BOOTSTRAP_JS).toContain('elementFromPoint');
  });

  it('treats a terminal as a TUI only on the alternate screen, so a plain shell scrolls locally', () => {
    expect(BOOTSTRAP_JS).toContain('function onAlternate()');
    expect(BOOTSTRAP_JS).toContain(`term.buffer.active.type === '${TERMINAL_BUFFER.ALTERNATE}'`);
    expect(BOOTSTRAP_JS).toContain('onAlternate() && term.modes.mouseTrackingMode');
  });

  it('fully resets xterm on switch so a previous TUI cannot leak its alt-screen/mouse mode into the next terminal', () => {
    expect(BOOTSTRAP_JS).toContain('term.reset()');
    expect(BOOTSTRAP_JS).not.toContain('term.clear()');
  });

  it('runs the momentum glide only for a normal buffer, never for a remote TUI redraw', () => {
    expect(BOOTSTRAP_JS).toContain('dragStarted && !isTui()');
    expect(BOOTSTRAP_JS).toContain('scrollViewport(velocity)');
  });

  it('loads the WebGL renderer, disposes it on context loss, and falls back to canvas on failure', () => {
    expect(BOOTSTRAP_JS).toContain(
      `new ${TERMINAL_RENDERER.WEBGL_GLOBAL}.${TERMINAL_RENDERER.WEBGL_GLOBAL}()`
    );
    expect(BOOTSTRAP_JS).toContain('webgl.onContextLoss(');
    expect(BOOTSTRAP_JS).toContain('webgl.dispose()');
    expect(BOOTSTRAP_JS).toContain('term.loadAddon(webgl)');
  });

  it('ships no debug logging: no diagnostic log statements, on-screen bar, or debug frames', () => {
    expect(BOOTSTRAP_JS).not.toContain('function log(');
    expect(BOOTSTRAP_JS).not.toContain('dbgEl');
    expect(BOOTSTRAP_JS).not.toContain('screenHash');
    expect(BOOTSTRAP_JS).not.toContain('#0f0');
    expect(BOOTSTRAP_JS).not.toContain('console.');
  });

  it('throttles the wheel to one notch per fixed drag distance so a TUI scrolls smoothly, not per touch event', () => {
    expect(BOOTSTRAP_JS).toContain(`Math.abs(wheelAcc) >= ${TERMINAL_SCROLL.WHEEL_STEP_PX}`);
    expect(BOOTSTRAP_JS).toContain(`wheelAcc -= dir * ${TERMINAL_SCROLL.WHEEL_STEP_PX}`);
  });

  it('resizes the pty only when the size actually changed (guarded), and re-fits after the real size settles via ResizeObserver', () => {
    expect(BOOTSTRAP_JS).toContain('term.cols === lastCols && term.rows === lastRows');
    expect(BOOTSTRAP_JS).toContain('new ResizeObserver(');
    expect(BOOTSTRAP_JS).toContain('.observe(root)');
    expect(BOOTSTRAP_JS).toContain(`'${TERMINAL_ACTIONS.RESIZE}'`);
    expect(BOOTSTRAP_JS).not.toContain('reclaimWidth');
  });

  it('refocuses the terminal on tap so the keyboard opens', () => {
    expect(BOOTSTRAP_JS).toContain("root.addEventListener('click'");
    expect(BOOTSTRAP_JS).toContain('term.focus()');
  });
});
