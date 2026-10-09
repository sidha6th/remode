# Mobile Bridge Extension — Rulebook

Binding rules for this repository. They extend the user's global instructions and override
defaults. Follow them exactly for every change.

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

## 1. No comments — code is the source of truth

- Do not write comments of any kind: no inline, block, docstring, or JSDoc/TSDoc.
- Explain intent through clear names and small, single-purpose functions.
- What each module/feature does, how it connects, and why lives in `MODULE_MAP.md` — keep
  that map current when you add or change a module. The map is the documentation; the code
  is the truth. When editing a file, delete any stray comments you find.

## 2. Architecture — clean, feature-wise, class hierarchy

```
src/
├── extension.ts        activate/deactivate entry (thin)
├── application.ts      composition root — constructs + wires every feature and the UI
├── common/             cross-feature: constants · types · core · services · helpers · utils
├── features/<feature>/ service (domain logic) + controller (transport) + constants + types
└── ui/                 webview UI, separated from logic (sidebar provider + webview bundle)
```

- Class hierarchy: `BaseDisposable` → `BaseService` / `BaseController`. Services hold domain
  logic; controllers hold transport (parse action → call service → send response).
- `BaseController` owns action dispatch (an `actions` map), error handling, and
  `response`/`emit` helpers. Features declare only their actions + logic — never re-implement
  dispatch, error wrapping, or messaging.
- The composition root (`application.ts`) is the only place features are constructed and
  wired. Register disposables via `track()` so teardown is automatic.

## 3. No hardcoded values

- No magic strings/numbers in logic. Ports, hosts, channel names, action/event names, shell
  defaults, docs URLs, command names — all live in `*.constants.ts` (feature-local or common).

## 4. Named payload types

- WebSocket message and payload shapes are named `export interface`/`type` in a shared
  `types` module, imported by every consumer (controller, service, UI). Never redefine a
  shape as an inline anonymous object per file.
- Inbound: `{ id, channel, action, payload }`. Outbound: `{ id, channel, event, payload, error }`.

## 5. No timers

- No `setTimeout`, `setInterval`, or `sleep` to implement behavior. Drive logic off real
  events/promises (e.g. child-process `exit`/`data`, VS Code events). If a timer seems like
  the only option, ask first.

## 6. Feature module shape

- Each feature is self-contained under `features/<feature>/`: `constants/`, `types/`, a
  `*.service.ts` (domain), a `*.controller.ts` (transport), and an `index.ts` barrel.
- Add a new capability by writing a controller that extends `BaseController`, declaring its
  `channel` + `actions`, and registering it in `application.ts`.
- A helper used by more than one feature moves to `common/`.

## 7. UI is separated from logic

- Webview UI lives in `src/ui/` and contains no business logic — the view provider only
  bridges messages to services. Logic stays in `src/features/`.
- Webviews use a strict CSP + nonce. The webview bundle builds to `dist/webview/` via esbuild.
- Render with a build-once skeleton + patch on state; never rebuild inputs (avoids clobber).

## 8. Dependencies

- Keep dependencies stable, maintained, and free of known vulnerabilities.
- Native modules (`node-pty`) must match VS Code's Node ABI; rebuild if the Extension Host
  reports an ABI mismatch. Externalize `vscode` and `node-pty` in the esbuild config.

## 9. Build, verify, ship

- `npm run typecheck`, `npm run compile`, `npm test` **and `npm run docs:check`** must pass before
  considering a change done. The docs check is not optional polish — see §17.
- Dev loop: F5 (Extension Development Host) into a test project, `Cmd+R` to reload.
- After any code change, repackage and reinstall so the user only reloads:
  `npx @vscode/vsce package` + `code --install-extension mobile-bridge-0.0.1.vsix`.

## 10. Sequencing async work — promises, not hope

- Long-running work is async (`Promise`/`async`-`await`); never block the extension host.
- Never order two async tasks by **polling a state flag** and never by
  `setTimeout`/`setInterval`/`sleep` (see §5). Both are race conditions — a "hope it works" /
  hope-peddling situation with undefined ordering.
- **Default, and almost always possible: place B inline after A.** `await` task A, then run
  task B in the same flow. If you can express the order directly, you must — do not reach for
  any handoff mechanism.
- **The promise-resolve handoff is a last resort for a case that ideally never arises** —
  only when B genuinely cannot be placed inline (B lives elsewhere, or A must not `await` B
  inside its own body). Then A takes a callback in the shape of a `Promise`'s `resolve` (a
  deferred / `Future`) and calls `resolve()` at A's **real completion point** — a `node-pty`
  `exit`/`data` event, a `ws` event, an fs callback; B `await`s that promise before it runs.
  This guarantees B runs iff A completed. Resolve on the real event — never on a timer or a
  polled flag.
- Decide the handoff synchronously (no `await` between reading state and acting) so ordering
  is race-free — mirror the user's global sequencing rule.

## 11. Reduce complexity — reach for Map/Set before loops

- Do not default to array `for`/scan when a `Map` or `Set` answers in O(1). Use a `Map` for
  keyed lookups (e.g. sessions/clients by id) and a `Set` for membership/dedup instead of
  `array.find`/`includes`/repeated `filter` on hot paths.
- Care about time and space: choose the lowest-complexity structure/algorithm that still
  reads clearly; avoid needless intermediate arrays and repeated passes over the same data.
- Arrays remain correct for ordered lists and small one-shot transforms — the rule is "no
  O(n) scan where an O(1) structure fits," not "never use arrays."

## 12. No silent failures — register every one

- Prefer to handle errors and early exits explicitly (log, respond, or surface). A `catch`
  that logs/responds, or an early `return` that is the documented normal path, is fine.
- If you must add a **genuinely silent** early `return` or a swallowed `catch` (one that
  neither rethrows, logs, nor surfaces), record it in `docs/SILENT-PATHS.md`
  (file · line · kind · why · risk · surfaced-where) in the **same change**. An unrecorded
  silent path is a bug.

## 13. Event naming — URL-style resource events

- Metadata / list / detail queries (and their live-push updates) are addressed by a
  **URL-style event name** on the `resource` channel — never ad-hoc action verbs.
  - Collection: a bare plural noun — `sessions`, `terminals`.
  - Instance: `resource:<id>` — `session:<id>`, `terminal:<id>`.
  - Sub-collection: descend with `/` — `session:<id>/terminals`.
  - Options (pagination, filters): a query string — `session:<id>/terminals?limit=20&cursor=…`.
- Inbound, the URL is the `action`; the response (and any pushed update) echoes the **same URL**
  as its `event`, with the data in `payload`.
- Parse the URL by splitting path segments (`resource` or `resource:id`) and reading the query
  with `URLSearchParams` — **never regex** (mirrors the URL-handling rule).
- The realtime terminal **byte stream** is a separate transport plane (`terminal` channel,
  action-based create/input/resize/kill/attach) — NOT a resource query, and it does not use
  this convention. The URL convention governs everything that lists or describes resources.
- Segment/resource names live in `*.constants.ts`; never hardcode the URL literals in logic.

## 14. Every branch must do something meaningful — logging is NOT handling

- Every branch (`if`/`else`/`catch`/error handler/early return) must leave the system in a
  **defined, usable state**. It must do one of: recover, retry off a real event, fall back to a
  working path, or **surface** the failure to the client/UI so someone can act on it.
- **A `logger.error`/`logger.warn` alone is NOT handling.** Nobody watches the output channel.
  A log that leaves a dead or unusable subsystem behind is a silent failure with extra steps —
  it only narrates the breakage. If the branch's entire body is a log, it is a bug.
- Specifically forbidden:
  - Leaving a **broken object assigned** so the feature reports healthy while it is dead
    (e.g. a failed server still left in `this.server`, so `running` returns `true`).
  - Swallowing a failure that **disables a feature** with no signal to the phone or the sidebar.
  - An `else` / `catch` that only logs and lets execution continue into an undefined state.
- On an unrecoverable failure: **clean up the broken state** (null out the dead object), flip the
  feature's status, and surface it — sidebar state and/or an error response on the channel — so
  the user can see it is off and can retry. A path with no way back to a working state is a bug.
- Relationship to §12: §12 covers **silent** paths (no log at all). §14 covers paths that **log
  but still leave the system broken**. Passing §12 never satisfies §14 — a log is the minimum,
  never the handling.

## 15. Socket events — one dispatcher, one boundary, fully typed

- **One registration point.** Inbound frames are parsed and dispatched in exactly one place
  (`MessageRouter.route` → the relay decision → `BaseController.handle`'s `actions` map). Never
  add a second socket listener, and never handle a frame outside a controller's `actions`.
  Adding a capability = a new action/event in the feature's controller, nowhere else.
- **Every message and payload is a named type** in a shared `types` module (`InboundMessage`,
  `OutboundMessage`, `RelayFrame`, `TerminalCreatedPayload`, …), one named `interface`/`type` per
  shape, concrete field types. No inline anonymous shapes per file.
- **No `any`, no `unknown` in logic, no `as` casts.** Controllers, services and the relay work on
  fully-typed values and never assert a shape to get past the compiler.
- **Validate at exactly one boundary.** JSON arrives untyped, so exactly one parser
  (`common/helpers/message.helper`, plus the relay's frame parse) turns a raw string into a named
  type, checking each field. `unknown` is allowed **only** as that parser's input; it must never
  escape into a feature. A frame that fails validation is rejected there, never trusted downstream.
- The parser is defensive: unknown channels/actions, missing fields and wrong types are rejected
  with an explicit error response (§14) — never coerced, never silently defaulted into a feature.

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

## 19. One socket, one protocol — never add a second transport for a new surface

- The phone holds **exactly one WebSocket to this extension** (umbrella `CLAUDE.md` §3.4: one connection,
  one auth, one protocol — the integration IS the product). Every new capability the phone needs — file
  content, a diff, an editor buffer — is **a new action/event on the existing channels** (§13/§15), never
  a new server, port, or side-channel. When the app grew a diff page, the server answered with a `git`
  `content` action on the **same** socket that already served `tree`/`stage`; it did **not** open a
  second endpoint or stream.
- Prefer **one bounded reply over a streaming/paginated feed** unless a payload is genuinely unbounded.
  The diff `content` action deliberately replaced an earlier paginated `diff`: it sends both file sides
  as a single correlated response (with binary/size caps, §14), because the phone computes the diff
  locally (mirroring VS Code's `{original, modified}` model) and a one-shot reply has no cursor/cache
  invalidation to get wrong. Reach for pagination only when a single response would be too large to send
  — and when you do, say so in the map (§17) so the bound is visible, never a silent truncation.
- Why this is a rule: a second transport is a second auth, reconnect, resume, and failure surface to keep
  in lockstep with the first — the exact complexity the single-socket decision exists to remove. If a
  surface seems to need its own pipe, that is the signal to model its data as an action on this one.

## 20. Destructive operations are single, explicit, client-confirmed — never bulk, never silent

- The extension drives a **real machine**: an action can permanently lose the user's uncommitted work.
  Such operations are allowed only in a **narrow, single-target, reversible-where-possible** form, and
  the destructive ones must be paired with a **client-side blocking confirmation** (the extension can't
  show UI, so the app owns the prompt — see the app rulebook §22). The server's job is to make the blast
  radius small and never expose a one-call "wipe everything".
- Concretely, for git: **`stage`/`unstage`/`stageHunk` are reversible** (index-only — `git reset HEAD`
  or `hash-object`+`update-index` put content back), so they need no special guard beyond path
  containment. **`revertHunk` writes the working file** (destructive: uncommitted edits are lost) — it is
  therefore **single-file, single-hunk, and only reached after the app's confirmation**. **`clean`
  (discard whole files) is never wired to any action** and tests assert no git action reaches it — a
  mistap must never be able to discard every working-tree edit.
- **Every client path is still resolved against the repo root and rejected if it escapes or equals it**
  (`resolveInside`) before any write — the socket accepts any string, so the containment boundary is not
  optional. A destructive op with an unbounded or repo-root path is the worst case and must be impossible.
- Why: this mirrors the app's §22. The value proposition (supervise a machine from your phone) means a
  careless destructive endpoint is not a slow UI — it is unrecoverable data loss on the user's real repo.

## 21. Every state mutation broadcasts — realtime is part of the feature, not an afterthought

- A feature that exposes machine state is **not done until every mutation PUSHES the fresh state to
  ALL connected clients**, so every device (and the requester's other screens) converges live —
  never on a manual refresh, re-request, or re-focus. Replying only to the client that made the
  change is not enough.
- Do it **deterministically**: after an operation that changes state, **explicitly broadcast** the new
  state — do not rely solely on an incidental VS Code change event that may or may not fire. Concretely,
  a raw `git update-index` / working-file write does **not** reliably re-fire `repo.state.onDidChange`,
  so the hunk `stageHunk`/`revertHunk` handlers call `publish()` themselves after applying, broadcasting
  the fresh `tree`+`status` to everyone; they do not trust the event alone. (The whole-file
  `stage`/`unstage` are real git operations and do fire the event, but the principle is the same:
  when in doubt, publish.)
- When you build ANY new capability that reads or changes state, wire its live push in the **same
  change** as the capability — it is part of the feature, not a follow-up.
- Why: the product is "control your machine from your phone." A listing that needs a manual refresh to
  reflect a change the user just made is a broken control surface. This mirrors the app's §23.
