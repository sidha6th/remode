# Mobile Bridge App — Rulebook

Binding rules for this repository. They extend the user's global instructions and
override defaults. Follow them exactly for every change.

## 0. Capture every rule the user states — never make them repeat it

- When the user states a rule, preference, or correction in conversation — anything phrased as
  "always/never X", "make sure Y", "don't do Z", "it should be…", or a correction of work already
  done — **check this rulebook first, and if it is not already covered, add it in the SAME change**
  as the implementation. Applying it once and moving on is a bug: the rule is lost the moment the
  conversation is.
- This is the one rule that keeps every other rule alive. Adding the rule is not optional extra
  work; it is part of doing the task.
- Placement: it goes in the rulebook that owns the code it governs. If it applies to both repos,
  add it to **both** (they are kept deliberately parallel). Cross-repo working agreements and
  anything about how to collaborate go in the umbrella `CLAUDE.md`.
- Write it as a **binding rule with its reason**, phrased so it stands on its own without the
  conversation as context — not a vague note. Include the failure it prevents where that is what
  makes it make sense.
- Rules are additive and permanent. Never silently drop, weaken, or reinterpret one. If a rule
  genuinely must be bent, say so explicitly and why — never silently (mirrors §14's spirit).

## 1. Hybrid only — one codebase, two platforms

- The app targets iOS and Android from a single Expo codebase.
- No platform-specific logic, styling, or packages inside `common/` or `features/`.
- All platform-specific code lives in `src/platform/<feature>/` behind one shared
  interface, with `*.ios.ts` / `*.android.ts` implementations and a `*.ts` fallback.
- Features depend on the platform interface only, never on a concrete `.ios`/`.android` file.

## 1a. Managed Expo — native config and folders

- **Stay in the managed / Continuous Native Generation (CNG) workflow.** Never hand-edit
  native project files. All native configuration — permissions, iOS `Info.plist` keys (e.g.
  `NSAppTransportSecurity`), `NSCameraUsage…` strings, `AndroidManifest` entries,
  entitlements, URL schemes — is declared in `app.json` (or a config plugin) and generated
  by Expo. Let Expo own the native layer.
- The `ios/` and `android/` folders are **generated build output** (`expo prebuild`). They
  are never edited by hand and **never committed** — they stay gitignored. Do not rely on
  anything living only inside them; if it must persist, it belongs in `app.json` / a plugin.
- `src/platform/` is the exception in name only: it holds platform-specific **TypeScript**
  (`*.ios.ts` / `*.android.ts`), which is app source and IS committed. It is not native
  config and never contains permissions or native project settings.

## 2. Packages

- Every dependency must be stable, maintained, Expo-compatible, and work on both
  iOS and Android. Add RN/native libs with `npx expo install`, never bare `npm install`.
- No dependency with known runtime vulnerabilities. Re-check on every add and over time.
  Build-time-only advisories inside Expo's own toolchain are tracked, not force-fixed
  (see README). Prefer Expo-supported libraries.

## 3. Hooks and side effects

- Do not use `useEffect` to react to state changes and trigger actions. Trigger the
  action at the event/handler where the state changes.
- `useEffect` is allowed only for component mount / unmount lifecycle work, at most
  one per component, and only when necessary.
- Zustand selector subscriptions are state reads, not side effects — they are allowed.

## 3a. A ref that mirrors a state — use `useStateRef`

- Never keep a `useState` and a `useRef` in sync by hand (setting the ref alongside every
  `setState`, or worse, syncing them in a `useEffect`). They drift and invite stale-closure
  bugs.
- When you need both a value that renders (state) **and** a synchronous, always-current read
  of it inside a callback/handler/event (ref), use `common/helpers/useStateRef`: one `set`
  updates both atomically. `const [setX, x, xRef] = useStateRef(initial)` — read `x` for
  render, `xRef.current` for the live value in callbacks.
- This is the required replacement for any existing hand-rolled state+ref pair; when you find
  one, migrate it.

## 4. No timers

- No `setTimeout`, `setInterval`, or `sleep` to implement a feature or fix a bug.
- Drive logic off real events/promises. If a timer seems like the only option, ask first.
- **Sanctioned exception (asked + approved):** the `socket-manager` store's auto-reconnect
  **exponential backoff** (base 1s ×2 … cap 30 min, max 10 attempts). Time is the only signal
  for "when to retry next," so it uses one `setTimeout` per pending attempt. The manual
  **Retry now** path is timer-free (fires on the button event). User-initiated disconnect never
  schedules a retry. Do not replace the backoff with a timer elsewhere without the same approval.
- **`requestAnimationFrame` is sanctioned for the terminal scroll's momentum/inertia — and only
  that.** Real "scrolling behaviour" (a flick that keeps gliding and decelerates after the finger
  lifts) cannot be event-driven — it must update per rendered frame — so the scroll glide uses one
  `rAF` loop that decays a `velocity` (`velocity *= GLIDE_DECAY`) and re-applies the same per-mode
  scroll each frame until `|velocity| < GLIDE_MIN_VELOCITY`, and is cancelled (`cancelAnimationFrame`)
  on the next `touchstart`. This is NOT a hand-rolled scroll engine — it just repeats xterm's own
  `scrollLines`/wheel-forward — and `rAF` is frame animation, not the `setTimeout`/`setInterval`/
  `sleep` this rule bans. Verified in real Chrome (a flick added glide frames after release, then
  stopped). Do not use `rAF` to poll state or sequence async work; that is still forbidden.
- **Terminal scrolling otherwise uses xterm's own APIs — never a hand-rolled scroll engine
  (load-more re-render, dead-zone accumulators).** It is split by mode, and the facts below were
  **verified in real headless Chrome with real (CDP, trusted) touch events**, not assumed:
  - xterm's *built-in* touch scroll does **not** work inside `react-native-webview` (a real touch
    drag moved the viewport 0 lines). Do not rely on it. `.xterm-screen{pointer-events:none}` is also
    wrong (it starves the tap-to-focus and dispatch targets).
  - **Normal buffer** → one passive `touchmove` handler calls xterm's public `term.scrollLines(±1)`,
    one line per accumulated **cell-height** of drag, so content follows the finger ~1:1 (measured
    300px → 20 lines, evenly paced). `attach` loads the server's full scrollback
    (`TERMINAL_VIEW.MAX_SCROLLBACK`) so there is history to scroll; it is the phone's own buffer,
    independent of the machine. `scrollLines` is the library's scroll API — using it is not a patch.
  - **Full-screen/mouse-tracking TUI** (vim/htop/`claude`: alternate screen, no scrollback, mouse
    tracking on) → xterm disables viewport scroll there, so the gesture must reach the program as
    **mouse-wheel input**: dispatch a `wheel` event at the touch point (`elementFromPoint`,
    `bubbles:true`) and xterm forwards it to the pty as a correctly-encoded mouse-wheel report
    (measured: SGR reports emitted). An input adapter, not a scroll engine.
  - **Detect a TUI by the ALTERNATE SCREEN, not by mouse mode alone** — `isTui()` is
    `term.buffer.active.type === TERMINAL_BUFFER.ALTERNATE && term.modes.mouseTrackingMode !==
    TERMINAL_MOUSE.NONE`. Forwarding a wheel only makes sense when a full-screen app owns the
    screen; a normal buffer always scrolls locally via `scrollLines`, so no wheel report can ever
    reach a plain shell.
  - **Reset xterm on every terminal SWITCH — `term.reset()`, never `term.clear()`.** `clear()`
    wipes the screen but KEEPS DEC private modes (alternate screen, mouse tracking) from the
    previously-viewed terminal. So after viewing a TUI (`claude`/`vim`: alt screen + mouse on),
    switching to a plain zsh left mouse mode ON, and every scroll forwarded SGR wheel reports that
    zsh printed as literal `64;col;rowM` garbage. `reset()` does a full RIS (mouse mode off, back to
    the normal buffer), and the server's `SerializeAddon` snapshot restores the NEW terminal's real
    modes on `attach` (verified: it re-emits `?1049h` + mouse tracking for a real TUI), so a reset
    loses nothing and no session's modes can bleed into the next.
  - **Smoothness rules (measured):** emit **one discrete step per fixed drag distance** — a
    cell-height for `scrollLines`, `TERMINAL_SCROLL.WHEEL_STEP_PX` for the wheel — never one step per
    `touchmove` (fires ~60/s; mouse mode ignores wheel magnitude → a jumpy flood). Keep the
    `touchmove` listener **passive** (no `preventDefault`) so the browser's fast path stays enabled.

## 5. Components

- One component per file. Each component is its own directory containing the component
  `.tsx` and a separate `*.styles.ts` stylesheet. No inline `StyleSheet` in the `.tsx`.
- Components are fully dynamic and reusable: no hardcoded values. Everything that varies
  comes from props, made optional with sensible defaults.
- Styling reads from `src/common/theme` tokens — never raw colors, sizes, or spacing.

## 6. File size

- Every file is at most 100 lines. Split larger units into smaller composable files.

## 7. State (Zustand)

- Use Zustand for state. Use the persisted store factory for any state that must
  survive restarts (offline-first). Feature stores live in the feature's `controllers/`;
  shared stores live in `common/controllers/`.

## 8. Architecture — clean, feature-wise

```
src/
  common/       cross-feature: components, controllers, services, helpers, constants, types, theme
  features/
    <feature>/
      presentation/
        <Screen>/            <Screen>.tsx + <Screen>.styles.ts
        sub_components/
          <Component>/       <Component>.tsx + <Component>.styles.ts
      controllers/           zustand stores (when needed)
      services/ helpers/ types/
  platform/     platform-specific implementations (see src/platform/README.md)
  navigation/   React Navigation setup
```

- A helper or component used by more than one feature moves to `common/`.
- Shared socket/IPC payloads are named `export interface` types in a shared `types`
  module, imported by every consumer — never redefined inline per file.

## 8a. No comments — code is the source of truth

- Do not write comments of any kind: no inline, block, docstring, or JSDoc/TSDoc.
- Explain intent through clear names and small, single-purpose components/functions.
- What each module/feature does, how it connects, and why lives in `MODULE_MAP.md` — keep
  that map current when you add or change a module. The map is the documentation; the code
  is the truth. When editing a file, delete any stray comments you find.

## 9. Offline-first

- Treat the network as unreliable. Persist state needed offline, cache reads, and
  reconcile on reconnect. Never block the UI on a live connection.

## 10. Sequencing async work — promises, not hope

- Long-running work is async; never block. But never order two async tasks by **watching
  state** (a `useEffect`/selector that fires "task B" once "task A" flipped a flag — see §3),
  and never by `setTimeout`/`setInterval`/delay (see §4). Both are race conditions — a "hope
  it works" / hope-peddling situation with undefined ordering.
- **Default, and almost always possible: place B inline after A.** `await` task A, then run
  task B in the same flow/handler. If you can express the order directly, you must — do not
  reach for any handoff mechanism.
- **The promise-resolve handoff is a last resort for a case that ideally never arises** —
  only when B genuinely cannot be placed inline (B lives elsewhere, or A must not `await` B
  inside its own body). Then A takes a callback in the shape of a `Promise`'s `resolve` and
  calls it at A's **real completion point** (a socket/bridge event, a real callback); B
  `await`s that promise before it runs. This guarantees B runs iff A completed. Resolve on
  the real event — never on a timer or a polled flag.
- Trigger the follow-up action at the event/handler where the state actually changes, not as
  a reaction to the state having changed.

## 11. Reduce complexity — reach for Map/Set before loops

- Do not default to array `for`/scan when a `Map` or `Set` answers in O(1). Use a `Map` for
  keyed lookups (e.g. sessions by id) and a `Set` for membership/dedup instead of
  `array.find`/`includes`/repeated `filter` on hot paths.
- Care about time and space: choose the lowest-complexity structure/algorithm that still
  reads clearly; avoid needless intermediate arrays and repeated passes. Keep render-list
  state cheap to look up.
- Arrays remain correct for ordered render lists and small one-shot transforms — the rule is
  "no O(n) scan where an O(1) structure fits," not "never use arrays."

## 12. No silent failures — register every one

- Prefer to handle errors and early exits explicitly (surface in UI, set an error/phase, or
  log). A `catch`/return that surfaces or is the documented normal path is fine.
- If you must add a **genuinely silent** early `return` or a swallowed `catch` (one that
  neither rethrows, surfaces, nor logs), record it in `docs/SILENT-PATHS.md`
  (file · line · kind · why · risk · surfaced-where) in the **same change**. An unrecorded
  silent path is a bug.

## 13. Event naming — URL-style resource events

- Resource queries (sessions, a session's terminals, …) are addressed by a **URL-style event
  name** on the `resource` channel, built via a shared helper — never hand-written literals.
  - Collection `sessions` / `terminals`; instance `session:<id>` / `terminal:<id>`; descend with
    `/` (`session:<id>/terminals`); options as a query string (`?limit=20&cursor=…`).
- Send `{ type: 'request', channel: 'resource', action: <url> }`; the response arrives as
  `{ type: 'message', channel: 'resource', event: <same url>, payload }` and is routed by URL.
- Build every URL through `common/helpers/resource-url` and match responses by URL — segment
  names live in `common/constants/protocol.constants`. Never regex a URL; never inline the literal.
- Terminal **bytes** stay on the action-based bridge (`create`/`switch`/`input`/…), NOT a
  resource query. This convention is for listing/describing resources only.

## 14. Every branch must do something meaningful — logging is NOT handling

- Every branch (`if`/`else`/`catch`/error handler/early return) must leave the app in a
  **defined, usable state**: recover, retry off a real event, fall back, or **surface** the
  failure in the UI (an error/phase in the store the screen renders) so the user can act.
- **A `console.*` or a swallowed error alone is NOT handling.** A branch whose entire body is a
  log narrates the breakage instead of fixing it. If the user cannot see that a feature is off,
  and cannot retry it, the branch is a bug.
- Specifically forbidden: leaving broken state assigned so the UI reports healthy while the
  feature is dead; dropping a failure that disables a screen with no visible signal; an `else`
  that only logs and falls through into an undefined state.
- On an unrecoverable failure: clear the broken state, set the feature's error/status in its
  store, and render it — with a retry affordance driven by a real event (a button press), never
  a timer (§4).
- Relationship to §12: §12 covers **silent** paths (no surfacing at all). §14 covers paths that
  log/record but still leave the app broken. Passing §12 never satisfies §14.

## 15. Socket events — one hook, one boundary, fully typed

- **One registration point.** Every inbound socket/bridge event is registered and dispatched in a
  **single hook** (`useSocketEvents`) via one exhaustive `switch` over a discriminated union.
  Never handle socket events in a component, a screen, or a second listener — event handling must
  never be spread across the app. Adding an event = adding a variant + a `case`, nowhere else.
- **Every event is a named type.** The inbound union (`SocketEvent`) and the outbound command union
  (`BridgeCommand`) live in `types/`, one named `interface` per variant, with concrete field types.
  No inline anonymous event shapes.
- **One definition per type — never duplicate a shape.** A type is declared exactly once and
  imported everywhere else. Placement follows use:
  - used by **one feature** → `features/<feature>/types/`;
  - used by **more than one feature**, or part of the **wire contract** the server and app agree on
    (`WindowPresence`, `TerminalSummary`, `TerminalCreateStatus`) → `common/types/`.
  The moment a second feature imports a type from another feature's `types/`, it moves to
  `common/types/` — a feature must never reach into another feature's types.
- Delete a type the moment nothing references it; a dead type is a lie about the protocol.
- **No `any`, no `unknown` in app code, no `as` casts.** Feature code, hooks, stores and components
  receive fully-typed events and never assert a shape.
- **Validate at exactly one boundary.** JSON arrives untyped, so exactly one parser
  (`socket-event.parser`) turns a raw frame into a `SocketEvent`, using **type predicates**
  (`value is X`) — never `as`. `unknown` is allowed **only** as a predicate/parser parameter there;
  it must never escape into the app. Unrecognised frames return `null` and are dropped.
- The parser is defensive: unknown event types, wrong channels, non-array payloads and malformed
  list entries are filtered out rather than trusted — a bad frame must never reach a store.
- Exhaustiveness is the point: the `switch` has a `case` per variant and no `default` that
  swallows, so a new event fails to compile until it is handled.

## 16. No bare string literals for types, events, or comparisons

- **Never write a bare string literal to name a type, event, action, channel, status, role, or
  key, and never compare against one.** `case 'error':`, `status === 'failed'`, `type: 'terminals'`
  are all bugs. A literal is invisible to the compiler: a typo compiles fine and fails at runtime,
  and renaming misses call sites.
- Every such vocabulary is an `as const` object in a `*.constants.ts`, and the **type is derived
  from it** — never hand-written in parallel:
  ```ts
  export const SOCKET_STATUS = { IDLE: 'idle', CONNECTED: 'connected' } as const;
  export type SocketStatus = (typeof SOCKET_STATUS)[keyof typeof SOCKET_STATUS];
  ```
  A discriminated union tags itself from the same source: `type: typeof SOCKET_EVENTS.READY`.
  This keeps the constant and the type impossible to drift apart, and `switch` still narrows.
- This covers **everything named by a string**: event/action/channel names, status and role values,
  errno codes (`EADDRINUSE`, `EPERM`), platform keys (`win32`, `darwin`), URL protocols, UI message
  types, and CSS/DOM keys used in logic.
- **Both sides share one vocabulary.** Wire values (channels, terminal actions/events, statuses)
  are declared in each repo's protocol constants and must **match exactly** — the server and the
  app agree on the same strings, declared once per repo, never inlined.
- The WebView bootstrap is a template string: **interpolate the constants into it**
  (`'${TERMINAL_EVENTS.DATA}'`) rather than re-typing the literal, so the injected JS and the RN
  side cannot drift.
- Fallback/display strings that are not part of a protocol still live in constants (§3).

## 17. The map and the manifest ARE the documentation — keep them current

- The code carries **no comments** by rule. That means `MODULE_MAP.md` and `manifest.json` are the
  only description of this system that exists. If they drift, the project becomes unreadable —
  to a new contributor and to any future session, which has nothing else to go on.
- Two levels, both mandatory, both updated in the **SAME change** as the code:
  - **`MODULE_MAP.md`** — module/feature level: what each module does, how it connects, and **why**.
    It also records known violations and pending work, so the gaps are visible.
  - **`manifest.json`** — per-file level: for every source file, its `purpose`, its `exports`, and
    its `lines`. Every file has an entry; a file with no entry is undocumented and is a bug.
- Updating them is part of the task, never a follow-up. Concretely, in the same change:
  add a file → add its manifest entry; delete a file → delete its entry; rename/move → move the
  entry; change what a module does → fix its map row.
- Write the **why**, not a restatement of the filename. `"Barrel"` is useless; the reason a module
  exists, the invariant it protects, or the failure it prevents is what cannot be recovered from
  the code. State known violations plainly rather than describing the intended behaviour.
- `exports`/`lines` in the manifest are mechanically derived from the source — never hand-edit them
  to disagree with the code; regenerate instead, so they cannot lie.
- **Every change, no exceptions.** "Any change" means any change: a new file, a deleted file, a
  rename, a new export, a changed behaviour, a fixed bug, a known violation. If the code moved,
  the map moved with it — in the same change, not "later".
- **It is verifiable, so it cannot rot on discipline alone.** `npm run docs:check` fails when a
  file has no manifest entry, an entry points at a deleted file, an entry has no `purpose`, or
  `exports`/`lines` disagree with the source. Run it before considering a change done — it is part
  of the same bar as `typecheck` and `test`. `npm run docs:sync` regenerates the mechanical fields
  (`exports`, `lines`) and lists any file still missing a `purpose`.
- Do not hand-write `exports`/`lines` — sync them. Hand-written metadata is metadata that lies.
- This rule exists because it was broken within an hour of being written: two files were edited and
  the manifest silently drifted. A rule the tooling cannot check is a rule that decays.
- **The rulebook holds only project-wide rules and best practices — never how a single feature
  behaves.** Anything specific to one feature's behaviour, architecture, or a fix particular to it
  (e.g. how the terminal handles the keyboard, how a screen positions the WebView) is documented in
  `MODULE_MAP.md` (and `manifest.json`), never as a rulebook section. A rule here must generalise to
  the whole codebase; if it only makes sense for one feature, it belongs in the map. This keeps the
  rulebook a short, stable list of what every change must follow, not a changelog of feature details.

## 18. Never update state without server confirmation — no optimistic UI

- The server is the source of truth. The app renders **what the server said exists**, never what it
  hopes will exist. A user action sends a command and **nothing else**; state changes only when the
  server confirms it (a correlated reply) or announces it (a push).
- Forbidden: adding/removing/mutating a list entry at the point of the user's action, "optimistic"
  inserts, or any local guess about what the server will do. If the server never confirms, the UI
  must keep showing the truth — nothing — not a row that does not exist on the machine.
- Concretely: `onNew` sends `create` and returns. The row appears only when `created`/the resource
  push arrives. Same for kill/remove. Local **UI** state (which page is open, which terminal is
  selected, keyboard armed) is not server state and is exempt.
- Why this is not optional: the app can show a terminal the machine does not have. That is worse
  than a slow UI — it is a lie about the machine you are trying to control, and every later action
  on that phantom row fails confusingly.
- Server side, the mirror of this rule: **only confirm what actually happened.** Do not reply
  `status: success` before the thing exists and is real (spawned AND surfaced). If any step fails,
  reply `failed` with the reason and present nothing (§14).

## 19. Logging — never a raw `console.*`; one flag-gated, dev-only helper

- **Never write a bare `console.log`/`warn`/`error` in a component, hook, store, service, or
  helper.** Scattered `console.*` ships noise to production and cannot be turned off centrally.
- **There is currently no logger** — the app ships with no diagnostic logging at all (the scroll
  investigation's temporary logs were removed once it was fixed). That is the preferred state.
- **When logging is genuinely needed, add ONE helper** (e.g. `common/helpers/logger` → `devLog`)
  and route everything through it — it must be the only place `console.*` appears, must **no-op
  unless `__DEV__`** so release builds never log, and must be **off by default and enabled by a
  flag**, not by editing call sites. Its scope/tag is a `*.constants.ts` value, never a bare
  string (§16). The WebView bootstrap is a separate JS context with no `__DEV__`, so a WebView-side
  log gates on a baked compile-time flag and reaches the RN side as a `post()` frame.
- Do not leave an unused logger sitting in the tree "for later" — add it in the same change as the
  first real log, and remove it when the last log goes (a helper with no callers is dead code).
- This is not §14's concern: §14 forbids a log that *stands in for handling* an error. §19 governs
  intentional diagnostics — which must still be centralised, dev-only, and flag-gated.

## 20. The window workspace is a tabbed navigator shell — the bottom bar is chrome, not a page element

- After a window is selected, the UI is a per-window **Bottom Tab Navigator** (`WindowTabsNavigator`).
  The bottom bar is **navigator chrome** (`WindowTabBar`), rendered **once** for every screen under it.
  It is never a component dropped onto individual pages, and never a local-state view-swap inside one
  screen. Adding a workspace surface (terminal, source control, editor, …) = adding a **tab route**,
  nothing else. This is why the bar is "global after the windows list" and is never duplicated.
- A detail page that must keep the bar visible — the **terminal page** — is a **nested-stack screen
  inside its tab** (`TerminalNavigator`: `TerminalList` → `TerminalView`), NOT a global overlay. Being
  under the tab navigator is what keeps the tab bar on it, and the nested stack staying mounted is what
  **preserves each tab's state** when the user switches tabs and comes back.
- The single terminal **WebView stays global** (locked decision — one WebView, socket+xterm inside) and
  is **positioned into the focused terminal screen's measured `rect`** (`terminal-slot` store). It is
  measured **once** per layout (`onLayout`), never per tab switch. Visibility is a separate `visible`
  flag: on **blur** the WebView goes to **opacity 0 in place** (geometry unchanged, xterm kept live,
  never reset); on **focus** it goes back to opacity 1. It does **NOT** move off-screen or re-`fit` on a
  tab switch. Why: moving the native WebView off-screen made it discard/repaint its layer, and re-`fit`
  reflowed the whole xterm grid — together a visible glitch every time the terminal reappeared. Toggling
  only opacity over stable geometry is glitch-free (no layout pass, no xterm reflow). Drive show/hide
  from navigation **focus/blur events** (one mount effect that also tears down — `DETACH`+`close` — on
  unmount), never a `useEffect` watching state (§3). A terminal `exit` for the on-screen terminal pops
  the page at the **event site** via `navigationRef.goBack()` (guarded to the `TerminalView` route),
  never by watching slot state.
- `ConnectionProvider` **memoizes its context value** (`useMemo(() => ({ send }), [send])`) so the
  frequent `rect`/`visible` updates that reposition the WebView do not re-render every `useConnection`
  consumer. A provider that rebuilds `value={{ ... }}` each render silently re-renders all consumers.

- Rationale (why this is the required shape, not a preference): a bar duplicated per page drifts and
  cannot persist state; an overlay that dodges the bar is a patch. Route-defined chrome is the
  recommended React Navigation structure and the only one that satisfies "bar always visible after
  window selection **and** each tab's state preserved."

## 21. Exactly ONE WebView owns the socket — any other WebView is presentational, never a second transport

- The app's **single WebSocket lives inside the one global terminal WebView** (`SocketBridge` in
  `ConnectionProvider`); this is a locked architecture decision (umbrella `CLAUDE.md` §3.2/§3.4: one
  connection, one auth, one protocol). **No other WebView may open a socket, and terminal/stream bytes
  must never cross the RN↔WebView bridge per event.** A second WebView is allowed **only** to render a
  self-contained document from data the app **already has** over that one socket — it takes its content
  as a **one-shot payload baked into the HTML** (or via `postMessage` for a local UI toggle), never as a
  live feed. The diff page's CodeMirror WebView is the reference: it receives both file contents as a
  finished payload and renders locally; it has **no socket, no reconnect, no streaming**.
- **Amendment (editor page, added when the code editor was built):** a presentational WebView MAY exchange
  **request/response language queries at interaction cadence** across the RN↔WebView bridge — e.g. the
  editor asking RN for the current buffer text on save/switch, reporting a clean→dirty transition, or (later)
  requesting completions/hover for a cursor position. This is **not** a second socket and **not** a
  per-keystroke byte stream (the two things §21 exists to forbid): the WebView still owns no connection, RN
  still owns the one socket and answers these from it via the parser (§15). The bright line is unchanged —
  **no WebView opens a socket, and no high-frequency stream (terminal bytes, per-keystroke content) crosses
  the bridge.** A dirty signal fires once per clean→dirty flip, not per keystroke; text crosses only on an
  explicit save/switch/close. The editor WebView (`features/editor/webview`) is the reference for this shape.
- Why this is a rule and not a case-by-case call: the whole product thesis is one integrated connection.
  A second socket-bearing WebView would mean a second auth/reconnect/resume surface to keep in sync, and
  pumping bytes across the bridge is the exact per-keystroke cost the terminal decision exists to avoid.
  If a surface seems to need its own live connection, that is a signal to route its data through the
  existing socket + parser (§15) and hand the WebView a payload — not to open a second pipe.
- Vendored web libraries for such a WebView follow the xterm precedent: a **committed, self-contained,
  offline generated bundle** (a `gen:*` script → a `*.generated.ts`), inlined into the document under a
  strict CSP with no remote origin — never fetched at runtime. Protocol/command strings inside the
  injected JS are **interpolated from the shared constants** (§16), so the WebView and RN cannot drift.

## 22. A destructive, unrecoverable action is gated behind a blocking confirmation — never a one-tap path

- An action that **permanently loses user data with no undo** — discarding uncommitted working-tree
  edits (a hunk/file *revert*/*discard*), deleting a file, force-overwriting content — must be gated
  behind an **explicit blocking confirmation** (a native `Alert` the user must actively confirm) and
  must **never** be the default or a single accidental tap. Its confirm button uses the platform
  `destructive` style; cancel is the safe default.
- **Reversible inverses need no confirmation.** Staging/unstaging (a hunk or a file) only moves data
  between the working tree and the index — nothing is lost, `git` can put it back — so those stay
  one-tap. The line is *recoverability*, not "git operation": stage is reversible, revert is not.
- This supersedes the earlier absolute "never let the phone discard the user's files": discard is now
  **permitted for a single, explicitly-confirmed hunk revert** (the user asked for it), and only that.
  **Bulk/whole-repo discard stays unbuilt** — `git clean`/`cleanAll` is never wired (a mistap must not
  be able to wipe every edit). If a future action can lose data, it inherits this rule or it is a bug.
- Why: the terminal/agent-supervision wedge means the phone drives a real machine; an unconfirmed
  destructive tap there is worse than a slow UI — it silently throws away work the user can't get back.

## 23. Realtime is part of every feature — the UI reflects live state, never a manual refresh

- Any surface that renders server/machine state must update **live** the moment that state changes —
  through a push the client subscribes to (socket event → parser → store → re-render, §15), **never**
  requiring the user to pull-to-refresh, re-navigate, or re-open a screen. Build the live-update path in
  the **same change** as the feature, not later — a feature that only shows fresh data on reload is
  incomplete.
- A user-triggered mutation must update **every affected surface** the instant the server confirms or
  pushes: e.g. staging a hunk refreshes the diff view **and** the source-control listing, on this device
  **and** every other connected device. If any mounted screen can show stale state after a change, that
  is a bug, not a nicety.
- This pairs with §18 (no optimistic UI): the client waits for the server's push, but once it arrives
  every subscribed screen reflects it immediately. A new live surface is a **new store subscription**
  off the one socket/parser/dispatch — never a poll, a timer (§4), or a manual "refresh" button.
- Why: this is a remote-control app. Stale-until-refreshed is the same failure as showing a machine
  state that isn't real (§18) — the user acts on a lie. Mirrors the extension's §21.
