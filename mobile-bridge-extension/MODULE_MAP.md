# Module map — mobile-bridge-extension

The documentation of record: what each module/feature does, how it connects, and why.
Code carries **no comments** (RULEBOOK §1), so this map and `manifest.json` ARE the documentation:
this file is the module-level map; `manifest.json` carries per-file metadata (purpose, exports,
size). Both must be updated in the SAME change as the code.

## Data flow (how it all connects)

```
phone ──ws──► ConnectionServer ──► MessageRouter ──┬─ window == self ─► <Feature>Controller ──► <Feature>Service
                (IBroadcaster)      (parse/route/relay)│                     (transport)            (domain logic)
                     ▲                                 └─ window == other ─► HubRelay ──► member socket
                     │                                                            │
                     └────── events / responses ◄─────────────────────────────────┘
                                                        [member window] HubClient (an IClientSession)
                                                          └─► its OWN router → its controllers → back up

extension.ts ─► application.ts (composition root) constructs + wires every module below
UI: SidebarViewProvider ⇄ webview  (talks to ConnectionServer + ForwardingService directly)
```

## Entry & wiring

| Module | What it does | Connects to | Why |
|---|---|---|---|
| `extension.ts` | `activate`/`deactivate`; creates `Application`, registers UI + commands | `application.ts` | Thin VS Code entry point |
| `application.ts` | Composition root: constructs services/controllers, registers them on the router, starts the server, registers the sidebar | every feature + `ui/sidebar` | One place owns construction + lifecycle |

## common/ (cross-feature)

| Module | What it does | Why |
|---|---|---|
| `core/base-disposable` | Tracks child disposables, disposes them safely | Uniform teardown |
| `core/base-service` | `BaseService` = disposable + logger | Base for all domain services |
| `core/base-controller` | `BaseController` = action-map dispatch, error handling, `response`/`emit` | Removes per-feature transport boilerplate |
| `services/logger.service` | Singleton output-channel logger | One log surface |
| `services/config.service` | Reads `mobileBridge.*` settings (host/port/shell/ownTerminals/enabled) | Central config access; **Global config is also the cross-window state bus** (Stop/port reach every window) |
| `constants/` | app, channel and runtime (errno/platform) vocabularies, all `as const` | No bare string literals in logic (§3/§16) |
| `types/` | message + config contracts (named), incl. the `window` target on both envelopes and `IFrameRelay` | Shared payload shapes (§4/§15) |
| `helpers/message.helper` | `parseInbound` — the ONE inbound validation boundary | Untyped JSON never reaches a feature (§15) |
| `utils/` | id + nonce generation, `isProcessAlive` (prunes dead windows / stale markers), `lanAddress` (first external IPv4 via `pickLanAddress`, so the sidebar can show the phone-reachable `ws://<lan>:<port>` instead of the useless `0.0.0.0`) | Small shared utilities |

## features/ (each: service = domain, controller = transport)

| Feature | What it does | Channel · actions → events | Connects to |
|---|---|---|---|
| `connection` | WebSocket server, per-client sessions, message routing, broadcast. `broadcast()` reaches connected clients **and** any attached relay target (`Set<IClientSession>`, `attachRelay`/`detachRelay`) — this is how a **member** window's events (`created`/`exit`/`data`) leave a window whose server has no clients: the `HubClient` pipe is attached as a target, so events flow to the hub, which relays them to phones. Bind failure handling per RULEBOOK §14: `EADDRINUSE` → `onBindConflict` (hub election); any other error → **discard the dead server** (so `running` cannot report healthy while dead, and a retry can rebind), record `lastError`, and notify `onError` listeners — the composition root turns that into a VS Code error card with **Retry** / **Open Settings**. `lastError` clears on `listening` | (transport backbone) | Router → all controllers; is the `IBroadcaster` |
| `terminal` | Owns the wire shape of a terminal: **`TerminalSummary` `{id,name,path,type}` via the single `toTerminalSummary` mapper**, used by BOTH the `created` event and the `resource` list — the two must never diverge (they did once: `created` sent `TerminalInfo`, the app required `TerminalSummary`, so a real terminal showed a false "could not create" popup). Spawns/streams real shells via `node-pty`. Each session runs a **headless xterm emulator** (`@xterm/headless` + `@xterm/addon-serialize`) fed the pty stream, so `attach` replays the **current screen** (serialized, colour intact) — not a raw transcript. The old 128KB byte buffer is **gone**: replaying a transcript re-ran history (two prompts after any redraw), corrupted on `clear`/vim, broke when replayed at a different width, and could slice an escape sequence at the cap. `snapshot()` is **async** — it flushes xterm's write queue first, because serializing immediately after a write returns an EMPTY screen. **Width: whoever resizes sets the pty size, and `resize` is DEDUPED** (`session.resize` is a no-op when the size is unchanged). Both the phone (attach/resize, sent only while a terminal is `active`) and the VS Code panel (`setDimensions`) set it. Dedup is what makes re-open safe: a pty resize makes the shell redraw with an erase-display (`ESC[J`) that clears both surfaces, so flipping the size on each open wiped content — but a same-size re-attach now short-circuits, so re-opening keeps its content. The phone measures its size from the WebView, which must have a **real size even when off-screen** (the app's hidden style uses the measured viewport / screen, not 1×1) — otherwise `create` measured a 1px terminal and spawned the pty at ~2 columns (vertical text). `TerminalService` owns the session `Map` and exposes **aggregate** `onData`/`onExit` streams (a `Set` of listeners) so every session — created by the phone **or** by the owned-terminal profile — broadcasts to clients; the controller subscribes once | `terminal` · create/input/resize/kill/list/attach → created/data/exit/killed/list. Every action carries the owning `window` so the relay reaches the window that holds the pty — without it, attaching to a **member** window's terminal hit the hub, found nothing and returned silence (a blank phone screen). `create` failures are **classified**: a bad shell/cwd (`ENOENT`/`EACCES`/`ENOTDIR`/`EPERM`) is `retryable: false` because retrying the same request can only fail again; anything else is transient. `attach` to a gone terminal replies `exit` so the client drops the stale row instead of waiting forever | `TerminalService` owns pty sessions |
| `owned-terminal` | **Every** terminal is a real VS Code panel terminal backed by our pty — both directions: VS Code-initiated ones via the contributed profile, and **phone-initiated ones via `OwnedTerminalPresenter`** (the `ITerminalPresenter` seam the `terminal` feature defines and this feature implements, so `terminal` never depends on `owned-terminal`). Before this, a phone `create` spawned a **hidden pty** that never appeared in the panel. Makes VS Code's terminals **extension-owned** so terminals the user opens in the panel can be viewed/driven from the phone. Contributes a terminal profile (`mobileBridge.ownedTerminal`) whose `TerminalProfileProvider` creates a `TerminalService` session and bridges it to a `Pseudoterminal` (`onDidWrite`←pty data, `handleInput`→pty, `setDimensions`→resize, snapshot flushed on `open`). A **deliberate** kill closes the panel terminal **quietly** — `onDidClose` fires with no exit code, because per `vscode.d.ts` a non-zero code *"signals failure which shows a notification"*, and a shell killed by signal exits `1`: forwarding that turned every intentional kill into a scary "terminal process terminated with exit code: 1" popup. A non-zero code the shell produced **itself** is still reported — so the same pty renders in the panel **and** streams to the phone. `DefaultProfileManager` makes it the default profile when `mobileBridge.ownTerminals` is on (default), saving the prior `terminal.integrated.defaultProfile.<os>` to `globalState` and restoring it when turned off; reconciles on `onDidChangeConfiguration` (no timer). **Width is owned by whoever last accessed the terminal** (one pty = one width; the phone and the panel share it): the phone attaching resizes the pty to the mobile width (`terminal.controller` onAttach), and the **machine reclaims its panel width when it re-accesses** — `OwnedTerminalPty` remembers the last size VS Code gave it via `setDimensions` and re-applies it on `restorePanelSize()`, fired both when the machine **focuses** the terminal (`OwnedTerminalFocusManager` on `window.onDidChangeActiveTerminal`, matched by `creationOptions.pty instanceof OwnedTerminalPty` — no cast) and when the machine **types** (`handleInput`, so an already-active terminal is reclaimed too, and typing never renders at the phone's width). `session.resize` is deduped, so the per-keystroke restore is a no-op after the first | (contributes a profile; sessions flow through `terminal`) | `TerminalService` + `ConfigService` + `context.globalState` |
| `filesystem` | Workspace tree, file read, change watch | `filesystem` · tree/read/watch → tree/content/changed | `vscode.workspace.fs` + `FileSystemWatcher` |
| `git` | Repo status + live change events. `status()` returns a `GitStatusPayload` `{ available, repositories }` — `available:false` when the git extension is absent — so the client tells **"git unavailable"** from **"no repositories"** (was a §14 violation that returned a bare `[]` for both) | `git` · status → status | `vscode.git` extension API |
| `presence` | Registers this VS Code window into the shared `globalStorageUri/windows/` dir — the file exists ⇔ window **open**, deleted on **close** (status is open/closed, NOT focus/visibility); lists all live windows, pruning dead pids; `fs.watch` → `refresh()` pushes changes, so a window opening/closing on the machine reaches the phone in realtime — **cross-window without the relay, because presence is a shared file, not process state**. `refresh()` re-reads and notifies **only when the window set actually changed**: `fs.watch` fires twice per file op on macOS, and deduping by comparing the list (not debouncing) keeps it timer-free (§5). Listeners are a `Set` — subscribing never clobbers an existing one. Service only (no channel) — consumed by `resource` | (feeds `resource`) | `context.globalStorageUri` (shared across windows) |
| `resource` | URL-addressed metadata queries (RULEBOOK §13) on the `resource` channel. `action`=url, response `event`=same url. Serves `sessions` (from presence) and `session:<id>/terminals` (pty summaries `{id,name,path,type}`). A request for **another** window is routed there by the hub relay; if it ever reaches the wrong window it **errors** rather than returning `[]`, so a routing failure is loud instead of looking like "no terminals" (§14). Parses via `URLSearchParams`+segment split, no regex; `limit` query paginates. Pushes `sessions` on presence change | `resource` · `<url>` → `<url>` | `PresenceService` + `TerminalService` |
| `hub` | **Cross-window state bus:** `mobileBridge.enabled` (Global config) is the shared on/off — VS Code fires `onDidChangeConfiguration` in **every** window, so Stop in one window stops the bridge everywhere and no window re-elects (`start`/`tryJoin`/`onMemberClosed` all respect it); the port does the same via `restart()`. `HubCoordinator` exposes `role` (`hub`/`member`/`unknown`) + `onRoleChanged` + `hubName`, so the sidebar shows the real role instead of a misleading Start button on a healthy member. Server hooks are wired once in the constructor, so `start()` is idempotent. Election (Stage 1): first window to bind `:4599` is the **hub** (writes `globalStorage/hub.json`), others become **members** and connect back to register — always over **loopback (`127.0.0.1`)**, never the bind host, since members are same-machine; this is why opening the server to the LAN (`host` = `0.0.0.0`) never changes member↔hub wiring. `HubCoordinator` runs election off the server's `listening`/`EADDRINUSE` events + an `fs.watch` on the marker + member socket-close — no timers. `MemberRegistry` keeps `Map<windowId, client>` (+ `Map<clientId, windowId>` for O(1) removal). `HubController` handles `hub`·`register`. If the hub **marker write fails** the window is elected hub but is undiscoverable — this now fires `onError`, which the composition root surfaces as a VS Code notification instead of a silent warning (§14). **Routing (Stage 2) is built AND verified end-to-end:** `HubRelay` forwards `window`-targeted frames down the member's socket, matches replies back to the asking phone via a pending `Map`, and broadcasts unsolicited member events; an unreachable window errors and a member that dies with requests in flight fails them (§14). `HubClient` implements `IClientSession`, so a member's own router treats the hub like a phone and its existing controllers answer unchanged; the pipe is also attached as a broadcast target so a member's `created`/`exit`/`data` reach the phone | `hub` · register; relays every channel for `window`-targeted frames | `ConnectionServer` election hooks + `PresenceService.identity` + `globalStorageUri` marker |
| `forwarding` | Tunnel options + availability + manual roadmaps (Local / Cloudflare / Tailscale) | consumed by the sidebar UI (not the ws) | `ITunnelProvider` registry; CLI detection via `spawn` |

## ui/ (separated from logic)

| Module | What it does | Connects to | Why |
|---|---|---|---|
| `sidebar/sidebar.view-provider` | WebviewViewProvider; bridges webview messages ⇄ services; pushes state (incl. the server's `lastError`). **Apply persists the port to `mobileBridge.port` (Global)** — config is the single source of truth, so the chosen port survives reload and is what `server.start()` and the hub marker advertise. No in-memory port field. **`setHost` (the Network toggle) persists `mobileBridge.host` = `0.0.0.0` (open to LAN) or `127.0.0.1` (local only, default)** so a phone can be let in from the UI without editing settings JSON — it only writes config; the **cross-window config bus restarts the hub** (host joined `PORT` in `application.onConfigChanged` → `coordinator.restart()`), so the toggle takes effect no matter which window it was clicked in, not only the window that happens to own the port. State carries `open` + `lanAddress` so the webview shows/copies the reachable `ws://<lan>:<port>` when open | `ConnectionServer`, `ConfigService`, `ForwardingService` | UI wiring only, no logic |
| `sidebar/sidebar.html` | Builds CSP + nonce HTML shell referencing the webview bundle | esbuild `dist/webview/` output | Secure webview host |
| `webview/main` | Panel logic: port field (Apply restarts server), **Network toggle (Local only ↔ Open to LAN)**, Start/Stop, Copy URL (copies the reachable LAN url when open), tunnel dropdown + roadmap | posts typed messages via `ui/protocol` | Front-end, build-once + patch render |
| `ui/protocol` | Named host⇄webview message types | both provider and webview | Single source of message shapes |

## Testing (`test/`, Vitest)

Unit tests live outside `src` under `test/`, mirroring the source layout. `vscode` and the
native/transport modules (`node-pty`, `ws`, `child_process`) are mocked so logic runs in
plain Node/jsdom. `test/mocks/vscode.ts` is the shared VS Code API stub (aliased to `vscode`
in `vitest.config.ts`). `tsconfig.test.json` type-checks the tests.

| Area | Covered |
|---|---|
| `common` | `parseInbound`, id/nonce utils, `BaseDisposable`, `BaseController` dispatch, `ConfigService` |
| `connection` | `MessageRouter` routing, `ClientSession` send/close, `ConnectionServer` lifecycle + broadcast, **bind-failure discard/surface/rebind (§14)**, relay-target broadcast |
| `terminal` | `TerminalService` session map + aggregate streams; `TerminalController` create (success **and** status=failed with reason), data/exit/input/resize/kill/list/attach, window stamping |
| `filesystem` | `FileSystemService` tree filter/map + read |
| `git` | `GitService` status mapping + detached HEAD |
| `forwarding` | `isCommandAvailable`, provider status, `ForwardingService.options` |
| `hub` | `MemberRegistry` O(1) both directions, `HubController` register, `HubCoordinator` role/election/enabled-gating, `HubRelay` forward/reply-routing/event-broadcast/unreachable+dead-member errors |
| `ui` | `dom` el/clear |

Run: `npm test` (`vitest run`), `npm run typecheck:test`.

## Notes for future work

- Adding a channel = new `features/<feature>/` (service + controller extending
  `BaseController`) registered in `application.ts`.
- Pending: reconnect-with-resume in `terminal` (ring buffer + seq + `resume` action); the `[observe]` listing of VS Code's own `window.terminals`; the §14 fixes in hub `writeMarker` and `git.status()`;
  real `cloudflared` auto-expose in `forwarding`; a `git diff` action.
