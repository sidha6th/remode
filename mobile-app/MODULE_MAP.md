# Module map — mobile-app

The documentation of record: what each module/feature does, how it connects, and why.
Code carries **no comments** (RULEBOOK §8a), so this map and `manifest.json` ARE the documentation:
this file is the module-level map; `manifest.json` carries per-file metadata (purpose, exports,
size). Both must be updated in the SAME change as the code.

Status: sessions → terminals → terminal view is built over one socket. Files/git are not built yet.

## App shell (how it starts)

```
index.ts ─► App.tsx ─► SafeAreaProvider ─► ConnectionProvider ─► NavigationContainer ─► RootNavigator ─► screens
                                             │ owns the ONE WebSocket (inside one WebView), connects on app open,
                                             │ requests presence, routes bridge events → feature stores, provides send()
theme tokens ◄─ every component's *.styles.ts   (the only source of style values)
zustand stores ◄─ presentation reads state; handlers call store actions (no useEffect chains)
```

Flow: Sessions (first page, live windows) → SessionTerminals (a window's terminals) →
tap a terminal → TerminalOverlay renders its bytes in the shared WebView (positioned into the
overlay's measured viewport). One socket serves all of it.

| Module | What it does | Connects to | Why |
|---|---|---|---|
| `index.ts` | Registers the root component with Expo | `App.tsx` | Expo entry |
| `App.tsx` | Root providers: safe-area, navigation, status bar | `src/navigation` | Composition root |
| `navigation/` | React Navigation native stack; `routes.ts` = route names + param types | screens | Central routing |

## common/ (cross-feature)

| Module | What it does | Why |
|---|---|---|
| `theme/tokens` + `theme/index` | Design tokens (color, spacing, radius, font, layout) | Single source of style values — no hardcoding in components |
| `controllers/resource-store.factory` | `createResourceStore<T>()` — **all** resource-store logic written ONCE: slices in a `Map<url, T[]>` keyed by the **event URL** (query stripped, so `?limit=` shares a slice), plus `setFor`/`upsertIn`/`removeFrom`/`drop`/`itemsFor`. A new resource costs **one line** — the store code does not grow with the app. `upsertIn`/`removeFrom` on an unloaded slice are no-ops (we never invent a partial list). Select with a slice selector + `EMPTY_RESOURCE` (never `?? []`, which re-renders forever) | Per-URL isolation without per-page store objects: updating one window's slice leaves other slices reference-identical, so their subscribers don't re-render |
| `controllers/store.factory` | `createStore` + `createPersistedStore` (Zustand, optional `partialize`) | Uniform state creation; persisted = offline-critical; `partialize` keeps runtime-only fields out of storage |
| `controllers/storage` | AsyncStorage-backed persist storage | Offline persistence engine |
| `controllers/connection.store` | Persisted server `url` (ws/wss) | Shared connection target; full connection feature (pairing/token/resume) is next iteration |
| `constants/connection.constants` | Default url + store name | No hardcoded values |
| `helpers/ws-url` | `normalizeWsUrl(input)` + `isValidWsUrl(input)` — accepts `ws`/`wss`, upgrades `http→ws` / `https→wss` (tunnels), defaults bare `host:port` to `ws://` | One place builds/validates the ws target; a tunnel `https://…` URL just works |
| `helpers/use-state-ref` | `useStateRef(initial)` → `[set, state, ref]`: one `set` keeps a rendering state and an always-current ref in sync | Removes hand-synced state+ref pairs and their stale-closure bugs (RULEBOOK §3a) |
| `components/ScreenPlaceholder` | Prop-driven placeholder screen (`.tsx` + `.styles.ts`) | Reference for the component pattern |
| `types/protocol.types` | The **wire contract** shared by the server and every feature: `WindowPresence`, `TerminalSummary`, `TerminalCreateStatus`. Declared once here because both `sessions` and `connection` consume them (RULEBOOK §15) — a feature never imports another feature's types | One definition per shape; no duplicates |
| `services/` | Empty until shared logic is promoted here | Promotion target per the rulebook |

## features/ (feature-wise; each has presentation + controllers + services/helpers/types)

| Feature | What it does | Status |
|---|---|---|
| `_template` | Copy-ready layout: `presentation/<Screen>` + `sub_components/<Component>` + a persisted `controllers` store + `types` | Template only |
| `connection` | **Core transport** (no feature name in it). Top-level `ConnectionProvider` owns the app's single WebView socket (`SocketBridge`), connects on app open, requests sessions, and routes every inbound frame through **one parser** → **one hook** (`useSocketEvents`) → stores; exposes `send()` via context. Owns the typed protocol (`socket-event.types` inbound, `bridge.types` outbound — tags derived from constants, §16), the `socket-manager` store (reconnect state machine), the `terminal-slot` store (drives the overlay), `ConnectionControls`, and `TerminalOverlay` | Built |
| `sessions` | Terminal death is pushed server→app: the `exit` event routes to `terminals.removeFrom(url, id)` (drops it from that window's slice) and, if that terminal is the one open, `terminal-slot.close()` — which pops the `TerminalOverlay` back to the listing, since the overlay is driven by `slot.open`, not a route. Handled at the event site (no `useEffect` chain, §3). An `exit` for a terminal not in the viewed list is a no-op. Sessions-first flow over the URL-event protocol (RULEBOOK §13): `SessionsScreen` (live windows from the `sessions` resource) → `SessionTerminalsScreen` (a window's terminals via `session:<id>/terminals`, fields `{id,name,path,type}`). `sessions` + `terminals` stores are one line each from `createResourceStore` (RULEBOOK §15/§16); URLs built via `common/helpers/resource-url` and used directly as slice keys | Built |
| `terminal` | The xterm **renderer content** only: the WebView document (`webview/` bootstrap+html+vendor, one-shot `reconnecting-websocket`), `AccessoryKeyBar`/`KeyBarButton`, `TerminalHtmlConfig`. Protocol names are **interpolated from the shared constants** into the injected JS so it cannot drift (§16). The transport wrapper is core (`connection/SocketBridge`) | Built |
| (planned) `connection` (pairing) | Secure pairing, token storage, reconnect-with-resume | Next iteration |
| (planned) `files` | File tree browse/read | Not built |
| (planned) `git` | Git changes + diff review/approve (the differentiator) | Not built |

### connection/ + terminal/ (how it connects)

```
ConnectionProvider (app root) ─ useConnectionProvider (owns the one socket, routes events, no useEffect)
  ├─ SocketBridge          the ONE react-native-webview; forwardRef send(command); hands RAW frames up
  ├─ socket-event.parser   THE ONE validation boundary: raw frame → typed SocketEvent (predicates, no casts)
  ├─ useSocketEvents       THE ONE registration point: exhaustive switch over SocketEvent → stores
  ├─ socket-manager store  reconnect state machine: user-disconnect ⇒ stay; drop ⇒ exp. backoff
  │                        (base 1s ×2 … cap 30m, max 10) + Retry now (immediate) + next-try clock
  ├─ ConnectionControls    url field + status dot + Connect/Disconnect + retry info (only subscriber)
  └─ TerminalOverlay       positions SocketBridge into its measured viewport when a terminal is open

WebView document (terminal/webview/): xterm + FitAddon + one-shot ReconnectingWebSocket + bootstrap
  RN ⇄ WebView bridge carries CONTROL only (connect/disconnect/request/create/switch/kill/input/
  ctrl/fit/list + ready/status/message/created/exit/list/error). Terminal bytes never cross the
  bridge — the socket lives beside xterm in the WebView and streams pty data into the renderer.
  Reconnection is NOT in the library (maxRetries:0) — the socket-manager store owns the policy.
```

| Module | What it does | Why |
|---|---|---|
| `webview/xterm-vendor.generated` | Committed vendored xterm + fit addon + **webgl addon** + css + `reconnecting-websocket` (built by `scripts/gen-xterm-asset.mjs`, `npm run gen:xterm`) | Offline, synchronous, version-pinned WebView bundle; regenerate on dep upgrade |
| `webview/terminal-bootstrap` | Browser JS run inside the WebView: creates xterm, loads the **WebGL renderer** (`@xterm/addon-webgl`; a `try/catch` falls back to xterm's canvas renderer if the WebGL context is unavailable, and `onContextLoss` disposes the addon so a runtime GPU-context loss — common when a mobile WebView is backgrounded — auto-reverts to canvas instead of going blank; every scroll frame paints at ~60fps in both modes), opens the `ReconnectingWebSocket`, maps server events↔xterm, applies one-shot ctrl. **Scrolling is split by terminal mode, both using xterm's OWN mechanisms** (RULEBOOK §4 — verified in real headless Chrome with real CDP touch events: xterm's *built-in* touch scroll does NOT scroll inside this WebView even with trusted touch, so it can't be relied on). One passive `touchmove` listener reads the drag delta and: a **normal shell** scrolls via `term.scrollLines(±1)` per accumulated **cell-height** of drag (xterm's public scroll API; content follows the finger ~1:1 — measured 300px → 20 lines) over the phone's own buffer, independent of the machine; a **full-screen/mouse-tracking TUI** (`vim`/`htop`/`claude`, alt screen + mouse tracking, detected by `isTui()` = `term.buffer.active.type === 'alternate' && term.modes.mouseTrackingMode !== 'none'`) gets a `wheel` event dispatched at the touch point (`elementFromPoint`, `bubbles`) which xterm forwards to the pty as a mouse-wheel report, so the app scrolls itself (measured: correct SGR reports forwarded). **Detection requires the alternate screen, not mouse mode alone** (a normal buffer always scrolls locally, so no wheel report can reach a plain shell). **Modes must not bleed between terminals:** `SWITCH` does a full `term.reset()` (RIS), never `term.clear()` — `clear()` keeps DEC private modes, so viewing a TUI (`claude`/`vim`: alt screen + mouse) then switching to a plain zsh used to leave mouse mode ON, and scrolling forwarded SGR wheel reports the shell printed as literal `64;col;rowM` garbage. `reset()` wipes mouse mode + returns to the normal buffer, and the server's `SerializeAddon` snapshot restores the NEW terminal's real modes on `attach` (verified: it re-emits `?1049h` + mouse tracking for a real TUI), so nothing is lost. `attach` loads the server's full retained history (`lines = MAX_SCROLLBACK` = 1000) so a normal shell has scrollback — no load-earlier pagination, no re-render/anchor. **Smoothness (measured):** both paths emit **one discrete step per fixed drag distance** (cell-height for lines, `WHEEL_STEP_PX` for wheel), evenly paced (the earlier jank was one wheel notch per `touchmove` + a non-passive listener; now passive). **Momentum/inertia** gives real "scrolling behaviour" **for a normal buffer only**: `touchmove` tracks a smoothed `velocity` (px/frame via `performance.now`), and on `touchend`/`touchcancel` (only after a real drag — a `dragStarted` gate, so a tap does not fling — **and only when NOT a TUI**) a `requestAnimationFrame` glide keeps applying the local `scrollViewport` scroll while decaying `velocity` by `GLIDE_DECAY` until it drops below `GLIDE_MIN_VELOCITY`. **A TUI drops the glide** — each glide frame there would be a network redraw round-trip, so it forwards the drag directly (distance-throttled wheel) and stops when the finger lifts; that is the remote-redraw ceiling, not a bug. The glide is cancelled on the next real **drag** (first `touchmove`), **not** on `touchstart` — the WebView fires bursts of spurious `touchstart`s after a gesture, and cancelling on `touchstart` killed the momentum instantly (the "no inertia most of the time" bug, verified: a stray `touchstart`+`touchend` mid-glide no longer stops it). rAF here is sanctioned (RULEBOOK §4) — it repeats xterm's own scroll, not a scroll engine; verified in real Chrome (a flick kept gliding after release, then stopped). **Width reclaim on touch is skipped for a TUI:** on `touchstart` the phone re-asserts its **mobile width** (`reclaimWidth()` → `resize`, server-deduped) ONLY in normal mode — in mouse mode a resize would `SIGWINCH` the TUI, forcing it to redraw and snap to the bottom, which cancelled every scroll (this was the "stuck" bug; the server proved claude scrolls on the forwarded wheel when it is NOT being resized). A tap fires `click` → `term.focus()` for the keyboard. **Known limitation:** a live TUI redraws constantly, so the one-shot `attach` snapshot can catch a partial frame; the live data stream that follows corrects it. The terminal surface sets `touch-action:none` so the browser stops interpreting the gesture and delivers more `touchmove` samples. No debug logging ships — the scroll diagnostics used during the investigation were removed once it was fixed (RULEBOOK §19) | The socket-in-webview half of the locked terminal decision; no raw/hand-rolled socket |
| `webview/terminal-html` | Assembles the self-contained HTML (strict CSP, inlined vendor + bootstrap, injected theme) | Single document, no remote origins |
| `connection/presentation/ConnectionProvider/useSocketEvents` | **The single registration point for every inbound socket event** (RULEBOOK §15): one exhaustive `switch` over the `SocketEvent` union → stores. Adding an event = a variant + a `case`, nowhere else | No socket handling is ever spread into components/screens |
| `connection/helpers/socket-event.parser` | **The one validation boundary**: raw frame → typed `SocketEvent` via type predicates (`value is X`), never `as`. Narrows `resource` messages by URL into `sessions`/`terminals`; filters malformed list entries; unknown frames → `null` | JSON is untyped; `unknown` is confined here and never escapes into the app |
| `connection/types/socket-event.types` | `SocketEvent` discriminated union — one named `interface` per variant, concrete field types, no `unknown` | Fully-typed events downstream; a new variant fails to compile until handled |
| `helpers/bridge` | `serializeCommand` (named `BridgeCommand`) | Typed RN→WebView control channel |
| `constants/terminal.constants` | Key kinds + the `KEY_BAR` layout + `KeyBarKey` | No hardcoded values (§3/§16) |
| `types/terminal.types` | `TerminalHtmlConfig` | Named contract for the WebView document |

## platform/ (hybrid — iOS/Android impls behind one interface)

| Module | What it does | Why |
|---|---|---|
| `_template` | `*.types.ts` interface · `*.ts` fallback · `*.ios.ts` · `*.android.ts` · `index.ts` accessor | Copy-ready pattern; Metro resolves per platform, TS stays sound |
| `keyboard` | `keyboardAvoidBehavior` (`padding` on iOS, `undefined` on Android) | Keeps the terminal + key bar above the soft keyboard without a `Platform.OS` branch in the feature |

Rule: features import a platform capability only through its interface/accessor, never a
concrete `.ios`/`.android` file. See `src/platform/README.md`.

## Testing (`test/`, jest-expo)

Unit tests live under `test/`. `jest-expo` is the preset; `test/setup.ts` mocks
`@react-native-async-storage/async-storage` with the library's official jest mock so the
persisted store factory runs without native storage. `tsconfig.test.json` type-checks tests.

| Area | Covered |
|---|---|
| `controllers/resource-store.factory` | `createResourceStore<T>()` — **all** resource-store logic written ONCE: slices in a `Map<url, T[]>` keyed by the **event URL** (query stripped, so `?limit=` shares a slice), plus `setFor`/`upsertIn`/`removeFrom`/`drop`/`itemsFor`. A new resource costs **one line** — the store code does not grow with the app. `upsertIn`/`removeFrom` on an unloaded slice are no-ops (we never invent a partial list). Select with a slice selector + `EMPTY_RESOURCE` (never `?? []`, which re-renders forever) | Per-URL isolation without per-page store objects: updating one window's slice leaves other slices reference-identical, so their subscribers don't re-render |
| `controllers/store.factory` | `createStore` state + actions; `createPersistedStore` init + AsyncStorage write under configured name/version |
| `theme` | token bundle shape, hex color format, ascending spacing scale |
| `common/helpers/ws-url` | `buildWsUrl` trims host; `isConnectable` host/port validation |
| `connection/helpers/socket-event.parser` | Lifecycle events; resource messages narrowed to typed `sessions`/`terminals` (carrying their url + window); malformed list entries dropped; non-array payload → `[]`; create success/failed; unknown status → failed; exit requires an id; unknown type/channel/invalid json → `null` |
| `connection/helpers/bridge` | `serializeCommand` |
| `sessions/controllers` (resource stores) | Slices keyed by event url; window isolation (updating one slice leaves the other reference-identical); `?limit=` shares a slice; never invents a slice for an unloaded window; upsert dedupes; remove by id; `drop` reclaims |
| `terminal/webview/terminal-html` | strict CSP, inlined xterm + reconnecting socket + bootstrap, theme injection, no raw `WebSocket` |

Run: `npm test` (`jest`), `npm run typecheck:test`. UI rendering of the terminal components
(WebView/gestures) is exercised on device via `npx expo start`, not in jest.

## Conventions (see docs/RULEBOOK.md)

- One component per directory: a `.tsx` + a separate `.styles.ts`, ≤100 lines, fully
  prop-driven, styled only from `theme` tokens.
- Zustand for state; persisted for anything needed offline.
- No `useEffect` side-effect chaining (mount/unmount only). No timers.
