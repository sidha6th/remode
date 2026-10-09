# Silent paths — mobile-bridge-extension

Registry required by RULEBOOK §12. Every genuinely silent early `return` or swallowed
`catch` (one that neither rethrows, logs, nor surfaces) must be listed here with its reason
and risk. A `catch`/return that logs or responds is not silent and is not listed.

Keep line numbers current when the code moves.

| File | Line | Kind | Why it is silent | Risk | Surfaced where |
|---|---|---|---|---|---|
| `src/common/core/base-disposable.ts` | ~20 | swallowed catch | Teardown must never throw — one child's `dispose()` failure must not abort disposing the rest | Low — teardown only | none (by design) |
| `src/common/helpers/message.helper.ts` | 7, 16 | early return / swallowed catch | Malformed inbound JSON (bad/absent `channel`/`action`, or parse error) → `undefined` | Low | caller: `MessageRouter.route` logs `Discarded malformed message` |
| `src/features/forwarding/helpers/command.helper.ts` | 9, `on('error')` | swallowed catch / event | A missing CLI or spawn error means "not available" → `resolve(false)` | Low — expected for absent CLIs | tunnel status badge (`cli-missing`) |
| `src/features/terminal/terminal.controller.ts` | 57 (`onInput`) | silent early return | Drops an `input` action with no payload | Low, but **unhandled** — no error sent to client | none — candidate to send an error response |
| `src/features/terminal/terminal.controller.ts` | 65 (`onResize`) | silent early return | Drops a `resize` action with no payload | Low, but **unhandled** | none — candidate to send an error response |
| `src/features/terminal/terminal.controller.ts` | 73 (`onKill`) | silent early return | Drops a `kill` action with no payload | Low, but **unhandled** | none — candidate to send an error response |
| `src/features/presence/presence.service.ts` | 79 (`read`) | swallowed catch | A corrupt/half-written window file → `undefined`, skipped from the list | Low — a mid-write file is picked up on the next `fs.watch` event | none (entry omitted until valid) |
| `src/features/presence/presence.service.ts` | 104 (`remove`) | swallowed catch | `unlink` of an already-gone / permission-denied window file is ignored | Low — self-heals; stale files are re-pruned on next `list()` | none (by design) |
| `src/features/resource/resource.controller.ts` | `listTerminals` | early return `[]` | A `session:<id>/terminals` for a window that is **not** this one returns empty — hub routing (Stage 2) not wired yet; a window's own terminals always resolve | Low — expected until Stage 2 | client sees an empty list (documented) |
| `src/features/hub/hub.controller.ts` | 25 (`onRegister`) | silent early return | Drops a `register` frame with no `windowId` | Low, but **unhandled** | none — malformed member handshake ignored |
| `src/features/hub/hub.coordinator.ts` | 120 (`readMarker`) | swallowed catch | Missing/corrupt `hub.json` → `undefined` → member waits for the marker watch instead | Low — self-heals when a live hub writes the marker | none (member simply doesn't join yet) |
| `src/features/hub/hub.coordinator.ts` | 128 (`removeMarker`) | swallowed catch | `unlink` of an already-gone marker is ignored | Low — best-effort cleanup; stale markers are pruned by pid-liveness on read | none (by design) |
| `src/features/filesystem/filesystem.controller.ts` | 33 (`onRead`) | silent early return | Drops a `read` action with no payload | Low, but **unhandled** | none — candidate to send an error response |
| `src/features/search/helpers/rg-parse.ts` | `parseRgEvent` catch | swallowed catch | A garbled/partial `rg --json` line → `undefined`, skipped from the results | Low — the service buffers COMPLETE newline-delimited lines, so a parse failure is a genuinely malformed rg line, not a split one; dropping one match line never breaks the search | none (the match is simply omitted; a real rg failure surfaces via `stderr` → `SearchResultsPayload.error`) |

## Removed (were wrong)

- `onAttach` no longer has silent returns. Both were mis-rated "Low — client will `list`/recreate":
  the client did **not** recreate, it sat on a **blank terminal forever**. No payload → explicit
  error; unknown/dead session → an `exit` reply so the client drops the stale row (§14, §18).

## Notes / normal-path guards (not silent failures, listed for context)

- `sidebar.view-provider.ts` `if (!this.view) return;` — no webview mounted yet; nothing to push.
- `connection.server.ts` `start()` `if (this.server) return;` — idempotent start guard.
- `features/terminal/helpers/spawn-helper.ts` `if (os.platform() === 'win32') return;` —
  Windows uses conpty, no spawn-helper exec bit to fix; the outer `catch` **logs** a warning.
- `git.service.ts` — absent git extension is logged AND surfaced: `status()` returns `{ available: false, repositories: [] }`, so the client can tell "git unavailable" from "no repos" (RULEBOOK §14). Not a silent path.
