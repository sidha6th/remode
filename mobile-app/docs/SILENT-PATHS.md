# Silent paths — mobile-app

Registry required by RULEBOOK §12. Every genuinely silent early `return` or swallowed
`catch` (one that neither rethrows, surfaces in UI, nor logs) must be listed here with its
reason and risk. A `catch`/return that surfaces (sets phase/error) or is the documented
normal path is not silent and is not listed.

Keep line numbers current when the code moves.

| File | Line | Kind | Why it is silent | Risk | Surfaced where |
|---|---|---|---|---|---|
| `src/features/terminal/helpers/bridge.ts` | 7–8 | swallowed catch / early return | Malformed bridge message from the WebView (parse error or no string `type`) → `null` | Low | dropped by `TerminalView.onEvent` (ignored) |
| `src/common/helpers/ws-url.ts` | 28–29 | swallowed catch | Un-parseable URL → `isValidWsUrl` returns `false` | Low | Connect button disabled (`canConnect`) |
| `src/features/connection/helpers/git-event.parser.ts` | `gitEvent` | early return `null` | A `git` frame that is neither `tree`/`content` nor `error` (or a `tree`/`content` with no window / invalid payload) is dropped | Low | git **errors** are NO LONGER dropped — they parse to `gitError` and surface in the SCM error banner; only unrecognised/invalid git frames fall through here (§15's documented parser behaviour) |
| `src/features/source-control/webview/diff-bootstrap.ts` | `onCommand` catch | swallowed catch | A non-JSON `postMessage` to the diff WebView is dropped | Low | none (the only sender is the app's own `mode` toggle, which always sends valid JSON) |
| `src/features/source-control/helpers/hunk-content.ts` | `parseHunkMessage` catch + early return | swallowed catch / early return `null` | A malformed hunk message from the diff WebView (bad JSON, unknown type, non-numeric range) parses to `null` | Low | `applyHunkMessage` returns without sending — a bad tap is a no-op, never a wrong stage/revert |
| `src/features/connection/helpers/fs-event.parser.ts` | `fsEvent` | early return `null` | A `filesystem` frame that is not `tree`/`changed` (e.g. the `watching` reply), or one with no window / a malformed payload, is dropped | Low | unrecognised filesystem frames fall through here (§15's documented parser behaviour); the file listing simply doesn't update from a frame it can't trust |
| `src/features/connection/helpers/editor-event.parser.ts` | `editorEvent` | early return `null` | An `editor` frame that is not `editors`/`opened`/`saved`, with no window, or a malformed `EditorContent`, is dropped | Low | unrecognised/invalid editor frames fall through here (§15's documented parser behaviour); the editor simply doesn't update from a frame it can't trust |
| `src/features/editor/helpers/editor-message.ts` | `parseEditorMessage` catch + early return | swallowed catch / early return `null` | A malformed message from the editor WebView (bad JSON, missing path/fields) parses to `null` | Low | `handleEditorMessage` returns without acting — a bad frame is a no-op, never a wrong save/close |
| `src/features/editor/webview/editor-bootstrap.ts` | `onCommand` catch | swallowed catch | A non-JSON `postMessage` command to the editor WebView is dropped | Low | the only senders are the app's own `load`/`requestText`, which always send valid JSON |
| `src/features/terminal/webview/terminal-bootstrap.ts` | 44 (webgl load) | swallowed catch | WebGL context unavailable → falls back to xterm's canvas renderer (the normal path on devices without a WebGL context) | Low | terminal still renders on canvas |
| `src/features/terminal/webview/terminal-bootstrap.ts` | 184 (`onServer`) | swallowed catch | Non-JSON frame from the socket is dropped | Low | none (webview drops the frame) |
| `src/features/terminal/webview/terminal-bootstrap.ts` | 221 (`onCommand`) | swallowed catch | Non-JSON bridge command is dropped | Low | none (webview drops the command) |

## Notes / normal-path guards (not silent failures, listed for context)

- `terminal-bootstrap.ts` `if (msg.channel !== 'terminal') return;` — ignores frames for
  other channels; expected filter.
- `terminal-bootstrap.ts` `attachCustomKeyEventHandler` `return false;` — consumes a one-shot
  ctrl keystroke; normal control flow, not a failure.
- `ws-url.ts` `normalizeWsUrl` empty-input → `''` — documented normal path.
