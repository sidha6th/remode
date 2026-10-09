# Project: Mobile Bridge (remote VS Code control from a phone)

This directory is the umbrella workspace. A Claude session started here should read this
file end-to-end before working — it carries the full context, decisions, and rationale so
work can continue without re-deriving anything.

## Documentation index

The code carries **no comments** by rule — so the map + manifest are the documentation of record.
Each repo has: `MODULE_MAP.md` (module level: what/how/why + known gaps) and `manifest.json`
(per-file: purpose · exports · lines, every file). Both are updated in the same change as the code
(RULEBOOK §17) — and it is enforced, not trusted: `npm run docs:check` in either repo fails on an
undocumented file, a stale entry, a missing purpose, or drifted metadata. `npm run docs:sync`
regenerates the mechanical fields.

- `@MODULE_MAP.md` — top-level repo overview (imported below).
- Per-repo instructions — each `CLAUDE.md` imports its own `docs/RULEBOOK.md` and
  `MODULE_MAP.md`; both auto-load when working inside that repo:
  - `mobile-bridge-extension/CLAUDE.md` → `mobile-bridge-extension/MODULE_MAP.md`
  - `mobile-app/CLAUDE.md` → `mobile-app/MODULE_MAP.md`

@MODULE_MAP.md

---

## 1. What we are building

A system to **control the VS Code on a machine, remotely, from a mobile phone**, with a
mobile-friendly interface. Early features: view/drive the machine's **terminal**, **code
editor**, and **git tree / changes (diff)**. Fully remote — the phone is a viewport onto a
machine running a VS Code extension.

Two halves:

- **mobile-bridge-extension/** — VS Code extension on the machine (the server). Hosts a
  WebSocket server, real terminals, filesystem, and git access.
- **mobile-app/** — Expo React Native app on the phone (the client). Mobile-native UI that
  connects to the extension over one WebSocket.

```
 phone (mobile-app)  ── WebSocket ──►  VS Code extension (mobile-bridge-extension)
   xterm.js terminal                     node-pty terminals
   file tree / git diff / editor         workspace.fs · vscode.git API
   native UI + gestures                  sidebar UI (port + tunnel guidance)
```

---

## 2. Product positioning (why this, not an existing tool)

Prior art exists: **VSCode Mobile** (extension + $2/mo web UI: Copilot chat, terminal,
files, git — but browser-only, thin editing, no native app, no offline, vague security),
**AirCodum/CodeAir**, Microsoft **Remote Tunnels**, **code-server**, **Codespaces**.

VSCode Mobile is the closest match and validates feasibility. Our differentiation wedge
(the reason to build rather than adopt):

- **Native mobile app** (not a webview shell) with real gestures + an accessory key bar.
- **Diff review + "approve from your phone"** — supervise AI coding agents running on the
  machine: get a push when the agent stops, review the diff, approve/redirect. This is the
  sharpest, most timely wedge and the primary differentiator.
- **Self-hosted / no subscription**, **E2E-encrypted**, **offline-first**, lower-latency.

Do NOT try to out-terminal Blink/Termius/VS Code. The value is the **integrated** surfaces
(terminal + files + git diff + agent supervision), not the terminal alone.

---

## 3. Locked architecture decisions (with rationale)

1. **Mobile framework = Expo React Native** (chosen by user). Terminal/editor are web libs,
   so RN hosts them in `react-native-webview`; native UI for everything else. (Capacitor
   would have 0 bridges but user picked RN; Flutter was rejected — Dart↔JS bridge + weak
   editor.)
2. **Terminal = xterm.js inside a WebView**, and the **WebSocket lives inside that WebView**
   next to xterm.js. Never pipe terminal bytes across the RN↔WebView bridge per keystroke;
   cross the bridge only for control events (new session, resize, copy).
3. **Never build a terminal emulator from scratch.** xterm.js is the same engine VS Code
   uses. We re-render the pty byte stream (NOT pixel-mirroring like VNC).
4. **Transport = a single WebSocket** for everything (terminal + files + git + diff). One
   connection, one auth, one protocol. This integration is the differentiator.
5. **Resilience = Mosh-inspired reconnect-with-resume, NOT embedded Mosh.** Server keeps the
   pty + a ring buffer with sequence numbers; a reconnecting client says "resume from seq N".
   Optionally predictive local echo later. Keep the terminal transport behind an interface so
   Mosh could be swapped in for just that channel if ever needed. (Blink Shell solves
   background/network via Mosh's server-side session + stateless UDP resync — we borrow the
   idea, not the code.)
6. **Remote reach = tunnels we control** (Cloudflare / Tailscale), plus Local (LAN) — NOT
   VS Code's built-in tunnel (see §4).

---

## 4. Verified technical constraints (do not re-litigate)

- **VS Code's built-in tunneling has NO desktop extension API.** Verified in `vscode.d.ts`:
  `env.asExternalUri` is *"a no-op if the extension is running on the client machine"* — it
  only tunnels when VS Code runs remotely. The Ports panel is manual-only. Tunnel
  enumeration (`workspace.tunnels` / `onDidChangeTunnels`) exists ONLY as **proposed API**
  (`vscode.proposed.tunnels.d.ts`) — usable in F5/Insiders but **cannot ship** in a VSIX on
  stable VS Code. **Conclusion:** the extension cannot trigger or detect VS Code's own dev
  tunnel. It was removed from the extension; only Local/Cloudflare/Tailscale remain, shown as
  availability-aware manual roadmaps.
- **VS Code's SCM view mode and group collapse state are NOT extension-visible.** Verified against
  `vscode.d.ts` + `scmViewPane.ts`: the list/tree mode is a workbench `RawContextKey('scmViewMode')`
  persisted in **workspace storage** (`scm.viewMode`), which *overrides* the `scm.defaultViewMode`
  setting once the user has ever toggled it — and no config listener re-applies that setting to an
  open view, so writing it is not a reliable way to drive the view. `SourceControlResourceGroup` has
  **no** collapsed property or event, and none of the 8 proposed SCM APIs add one. Only a **one-way
  write** exists (`workbench.scm.action.setListViewMode` / `setTreeViewMode`). **Conclusion:** the
  machine's SCM view mode / collapse state cannot be read or observed, so the phone owns its own
  view mode + collapse locally (persisted). What IS syncable is the **data**: `repo.state.onDidChange`
  pushes a fresh tree to the phone. Do not attempt to mirror the real SCM panel, and never poll for
  it (§5 bans timers, and it would be guessing anyway).
- **iOS suspends the WebView in the background** — sockets drop. The pty lives server-side
  and survives; the app must reconnect + resync, and use **push notifications** for alerts,
  not a held-open socket. (Android is more permissive but treat both the same.)
- **Terminal fidelity depends on:** matching `cols/rows` to the WebView geometry (send
  `resize` to node-pty — mismatch breaks vim/tmux/htop), bundling the same monospace/Nerd
  font, matching the color theme, and using the xterm `webgl` addon for heavy redraw. Not
  supported by xterm.js: sixel / inline images (niche, ignore).
- **node-pty is a native module** — must match VS Code's Node ABI. Prebuilt loads on this
  machine (darwin-arm64); if the Extension Host throws an ABI error on first pty spawn, run
  `npx @electron/rebuild` or `npm rebuild node-pty`.
- **No Termux for iOS** (Apple forbids local `fork/exec`). Our remote design is the only way
  to get a real shell on iOS. On-device SSH clients (Blink on iOS; Termius/ConnectBot on
  Android) are terminal-only — not our integrated scope.

---

## 5. mobile-bridge-extension/ (the machine side)

VS Code extension, TypeScript, bundled with esbuild. Deps: `node-pty`, `ws`.

**Clean architecture, class-hierarchy based:**

```
src/
├── extension.ts            activate/deactivate entry
├── application.ts          composition root (wires features + UI)
├── common/
│   ├── constants/          app + channel constants (no hardcoded values in logic)
│   ├── types/              message + config contracts (named types)
│   ├── core/               BaseDisposable → BaseService / BaseController
│   ├── services/           LoggerService (singleton), ConfigService
│   ├── helpers/ utils/     message parsing, id + nonce
├── features/
│   ├── connection/         WebSocketServer, ClientSession, MessageRouter, ConnectionServer
│   ├── terminal/           node-pty sessions (constants/types/session/service/controller)
│   ├── filesystem/         tree / read / watch
│   ├── git/                status + live change events (vscode.git API)
│   └── forwarding/         ITunnelProvider registry: Local, Cloudflare, Tailscale
└── ui/
    ├── sidebar/            WebviewViewProvider (wiring only) + html builder
    └── webview/            the panel: main.ts (skeleton+patch), styles, roadmap view
```

- **Base hierarchy:** every feature has a `service` (domain logic, extends `BaseService`)
  and a `controller` (transport, extends `BaseController`). `BaseController` owns
  action-dispatch via an `actions` map, plus error handling and `response`/`emit` helpers —
  features only declare their actions + logic. No duplication.
- **Message protocol:** inbound `{ id, channel, action, payload }`; outbound
  `{ id, channel, event, payload, error }`. Channels: `terminal`, `filesystem`, `git`.
  Terminal actions: create/input/resize/kill/list; events: created/data/exit/killed/list.
- **Sidebar UI:** activity-bar webview. Shows server status + a **port field whose Apply
  restarts the server (resets/drops connections)**, Start/Stop, copy ws URL, and a **tunnel
  dropdown defaulting to Local**; each option shows a status badge (Active / CLI detected /
  CLI not found) and a manual roadmap + docs link. UI (`src/ui`) is fully separated from
  logic (`src/features/forwarding`). CSP + nonce; esbuild builds a second bundle to
  `dist/webview/`. Render uses build-once-skeleton + patch (never clobbers the port input).
- **Config:** `mobileBridge.host` (127.0.0.1), `mobileBridge.port` (4599), `mobileBridge.shell`.
- **Build/verify:** `npm run typecheck`; `npm run compile` (esbuild); `npm run watch`.
  Dev loop: **F5** into a test project + `Cmd+R` to reload. Ship/install: `npx @vscode/vsce
  package` + `code --install-extension mobile-bridge-0.0.1.vsix`.
- **Working agreement:** after ANY extension code change, repackage + reinstall so the user
  only has to reload VS Code.
- **Status:** built, typechecks, installed. Runs on `ws://127.0.0.1:4599`. node-pty loads.
- **Rules honored:** no comments; constants in `*.constants.ts`; named payload types; no
  timers (CLI detection is event-driven via `spawn` exit); reusable/modular.

---

## 6. mobile-app/ (the phone side)

Expo SDK 57, RN 0.86, TypeScript (strict). Hybrid iOS + Android. Deps: React Navigation
(native stack), react-native-screens, safe-area-context, AsyncStorage, zustand.

**Structure** (mirrors the extension's clean, feature-wise split):

```
src/
├── common/       components · controllers (zustand store factory + persist) · services ·
│                 helpers · constants · types · theme (design tokens — only source of styles)
├── features/<feature>/
│   ├── presentation/  <Screen>/ + sub_components/<Component>/  (each: .tsx + .styles.ts)
│   ├── controllers/   zustand stores
│   └── services/ helpers/ types/
├── platform/<feature>/  *.types.ts · *.ts (fallback) · *.ios.ts · *.android.ts · index.ts
└── navigation/   React Navigation (native stack)
```

`_template/` folders under `features/` and `platform/` are copy-ready layout references.

- **Rulebook:** `mobile-app/docs/RULEBOOK.md` (imported by `mobile-app/CLAUDE.md`). Key rules:
  hybrid-only (platform code only under `src/platform/`); **no `useEffect` for side-effect
  chaining** (mount/unmount only, ≤1 per component); **no timers** (ask first); components
  fully prop-driven with defaults, **no hardcoded style values** (theme tokens only);
  **one component per dir** with a separate `.styles.ts`; **≤100 lines per file**; **Zustand**
  (persisted for offline-critical state); promote shared code to `common/`; **offline-first**;
  add native deps with `npx expo install`; **no runtime-vulnerable deps**; no comments; named
  shared types.
- **Offline-first:** persisted stores; cache-then-sync for tree/git/scrollback; reconnect
  with resume; no screen blocked on a live socket.
- **Status:** scaffold only (no features). Typechecks. Boots to a placeholder screen
  (unverified on a simulator). Run: `npx expo start`.
- **Vulnerability note:** the only advisories (10, moderate) are **build-time-only**
  (`xcode → uuid`) inside Expo's own prebuild toolchain — not in the runtime bundle, not from
  our libs. Do NOT run `npm audit fix --force` (breaks Expo). Documented in the app README.

---

## 7. Roadmap / next steps (not yet built)

**Extension:**
- Reconnect-with-resume in the terminal channel: per-session ring buffer + sequence numbers
  + a `resume { sessionId, lastSeq }` action. (Highest-leverage next item; pure server-side.)
- Optional real one-button expose via `cloudflared` (spawn + capture public `wss://` URL) —
  the `ITunnelProvider` seam is ready for it.
- `git diff` action (unified diff per changed file) for the mobile review screen.

**Mobile app (build features, none exist yet):**
- Connection feature: WebSocket client + reconnect/resume, secure pairing/token storage.
- Terminal feature: xterm.js in a WebView (socket inside), the **accessory key bar**
  (esc/ctrl/tab/arrows/`|`/`/` — mandatory), session switching (tabs + overview grid).
- File tree + git diff **review/approve** screens (the differentiator).
- Push notifications for "agent stopped / needs approval".

**Cross-cutting:** a shared message-protocol types module (extension + app agree on payloads).

---

## 8. Working agreements

- **Capture every rule the user states — never make them repeat it.** When the user states a
  rule, preference, or correction ("always/never X", "make sure Y", "it should be…", or a
  correction of past work), check the rulebooks and, if it isn't already covered, **add it in
  the same change** as the implementation. Applying it once and moving on loses it. It goes in
  the rulebook owning that code (both, if it spans both — they're kept parallel); cross-repo
  collaboration rules go here. Write it as a binding rule *with its reason*, standing on its own
  without the conversation. Rules are additive and permanent — never silently drop or weaken one;
  if one must be bent, say so explicitly and why. See each repo's RULEBOOK §0.
- **Answer simply and short — write for a beginner.** Give the fix as a few plain steps the
  user can follow without background. Cut history, trade-off tables, "why it worked before",
  and anything not needed to act. Keep the reasoning to one line, only if it helps. This is
  because long, branching explanations confuse more than they help — the user acts on a short
  answer, not an essay. (Deeper detail only when the user asks for it.)
- **Always track multi-step work with a todo list.** For any task with more than a couple of
  steps (or several user asks in one message), create a todo list at the start (TaskCreate) and
  keep it current — mark a task in_progress before starting it and completed the moment it's
  done. This keeps the work on track, stops steps being dropped across a long/back-and-forth
  session, and shows the user real progress. Skip it only for a single trivial step.
- Follow the user's global rules (concise replies; verify, never assume; no comments; no
  timers; no `useEffect` side-effect chaining; named IPC/payload types) AND each repo's rules.
- When unsure about a VS Code / Expo API, VERIFY against the real type defs/docs — do not
  guess. Several past decisions hinged on exact API contracts.
- Both repos live side by side under this umbrella dir; keep them separate projects.
