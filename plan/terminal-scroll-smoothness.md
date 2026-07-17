# Plan — Smooth terminal scrolling (any terminal type)

Goal: make scrolling in the mobile terminal feel smooth for **every** terminal, honestly
acknowledging that the two terminal modes have different physical ceilings.

## The two modes (why one plan can't be "just make it smooth")

A terminal on the phone is one of two things at any moment:

1. **Normal buffer** — a plain shell showing command output, logs, `git log`, etc. The client
   (xterm on the phone) holds a **local scrollback buffer**. Scrolling is a **local** operation
   with **no network** → this can be genuinely buttery.
2. **Alternate-screen TUI** — `claude`, `vim`, `htop`, `tmux`, `less`. The app switches to the
   alternate screen (`\e[?1049h`), which has **no scrollback**; the app owns the whole screen,
   keeps its history as its **own data on the machine**, turns on mouse tracking, and **redraws
   in place** when it scrolls. The client has nothing local to scroll — a scroll gesture must be
   **forwarded to the app as a mouse-wheel event**, the app redraws, and that redraw comes back
   over the network. This round-trip is the ceiling; **no terminal client makes remote-TUI scroll
   native-smooth** (SSH+vim, mosh+tmux, Blink, Termius all behave this way). It is physics.

Detection: `term.modes.mouseTrackingMode !== 'none'` (+ alternate buffer) ⇒ TUI mode.

## Verified facts (measured, not assumed)

Measured in real headless Chrome (Puppeteer + real CDP touch) and on-device logs:

- Touch reaches the WebView code fine (`touchstart`/`touchmove` fire).
- Client chain is correct: touch → wheel → xterm → correct **SGR mouse-wheel report**
  (`\e[<64;..M` up / `\e[<65;..M` down) → forwarded to the pty (`toPty` counts up).
- Server-side, `claude` **does** scroll its transcript on those wheel reports.
- xterm's **built-in touch scroll does NOT work** inside `react-native-webview` (real touch
  moved the viewport 0 lines) — so normal-buffer scroll must use xterm's public `scrollLines`.
- The WebView delivers **coarse touch**: ~5–7 `touchmove`s per drag with jumps up to ~79px
  (a real 60Hz drag is dozens of small moves) — a major source of the chunky feel.
- The earlier "stuck" bug was `reclaimWidth()` resizing the TUI on every touch (`SIGWINCH` →
  redraw → snap to bottom). Fixed: no width-reclaim in TUI mode.
- The earlier "no momentum" bug was the WebView firing **bursts of spurious `touchstart`s** that
  cancelled the glide; fixed by cancelling the glide only on a real drag (first `touchmove`).

## The plan (front-loads fixes that help BOTH modes)

### Step 1 — WebGL renderer (helps every terminal) — highest impact, self-contained
xterm's default canvas renderer drops frames on heavy repaint; that is a large part of the jerky
feel in both modes. Add `@xterm/addon-webgl` (bundle it like the existing xterm vendor asset) and
load it in the WebView so every scroll frame paints at ~60fps. Fallback to canvas if WebGL context
is unavailable.

### Step 2 — Fix coarse touch sampling (helps every terminal)
Get the WebView to deliver ~60Hz `touchmove` with small deltas instead of ~5–7 chunky events.
Investigate `touch-action` CSS on the terminal element, `react-native-webview` props, and whether
the passive listener setup is throttling. Smooth input is half of smooth scrolling and is
independent of the network. Measure moves-per-drag before/after.

### Step 3 — Normal shells → buttery (local, achievable)
Keep local `scrollLines` (per accumulated cell-height of drag) + `requestAnimationFrame` momentum
glide — all on the phone, no network. With Steps 1–2 this becomes native-smooth. `attach` already
loads the server's full scrollback (`TERMINAL_VIEW.MAX_SCROLLBACK`) so there is history to scroll.

### Step 4 — TUIs/claude → as smooth as the ceiling allows (remote redraw)
- Direct wheel-forward, but **coalesce to one batched scroll per frame** (not one wheel per
  `touchmove`, which floods the network and thrashes redraws).
- **Drop the momentum glide in TUI mode** — each glide frame is a laggy network hop; direct
  forwarding is the best a remote TUI can do.
- Benefits from Step 1 (fast repaint of the incoming redraws).
- Accept it will be "SSH+vim responsive," not native-buttery. Not a bug.

### Step 5 — Transport latency
Batch input frames, keep per-event latency minimal (LAN now; later binary frames + Mosh-style
reconnect/resync) so Step 4 is as tight as possible.

### Step 6 — Native review surfaces (the real win for agent output)
For the content that actually matters — diffs, agent messages, git changes — render them as
**native, locally-scrollable** mobile screens instead of scrolling a raw remote TUI. Buttery
because local, and it is remode's actual differentiator (native agent supervision / "review the
diff, approve from your phone"), not being a better terminal.

## Order of execution

Step 1 (WebGL) → Step 2 (touch sampling) → fold momentum/debug into the clean Step 3/4 split →
Steps 5–6 as larger follow-ups. Steps 1–2 lift every terminal immediately.

## Cleanup owed (temporary scaffolding to remove when done)

Added for diagnosis, must be stripped once smoothness is settled:
- The on-screen green debug bar (`dbgEl`/`showDbg`) in `terminal-bootstrap`.
- The `DEBUG_FRAME` posts on `touchstart`/`touchend` and the `[term-scroll]` `console.log`
  intercept in `SocketBridge`; delete the `DEBUG_FRAME` constant.
- The `dbg`, `screenHash`, and `toPty`/`ptyLast` instrumentation counters.

## Verification method (keep using it)

- Real headless Chrome via `puppeteer-core` + CDP touch events to measure the client logic
  (wheels/lines emitted, evenness, momentum glide, spurious-touch handling).
- On-device `[term-scroll]` logs for what only the real WebView can show (touch delivery rate,
  the `screen=` checksum for whether the phone's rendered content actually changes).
- Server-side `ws` client to confirm the app (claude) responds to forwarded wheel reports.

## Known ceiling (state plainly, do not re-litigate)

Remote TUI (alt-screen) scrolling is redraw-over-network and **cannot** be made native-buttery
from the client — the scrolled frames exist only inside the app on the machine. The buttery
experience is (a) local scrollback for normal buffers, and (b) native views for the content we
care about (Step 6). The one technique that makes remote scrolling native — app control-mode
integration (e.g. iTerm2 + `tmux -CC`) — requires the app to cooperate; generic TUIs do not.
