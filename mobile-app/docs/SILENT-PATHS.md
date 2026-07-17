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
| `src/features/terminal/webview/terminal-bootstrap.ts` | 44 (webgl load) | swallowed catch | WebGL context unavailable → falls back to xterm's canvas renderer (the normal path on devices without a WebGL context) | Low | terminal still renders on canvas |
| `src/features/terminal/webview/terminal-bootstrap.ts` | 184 (`onServer`) | swallowed catch | Non-JSON frame from the socket is dropped | Low | none (webview drops the frame) |
| `src/features/terminal/webview/terminal-bootstrap.ts` | 221 (`onCommand`) | swallowed catch | Non-JSON bridge command is dropped | Low | none (webview drops the command) |

## Notes / normal-path guards (not silent failures, listed for context)

- `terminal-bootstrap.ts` `if (msg.channel !== 'terminal') return;` — ignores frames for
  other channels; expected filter.
- `terminal-bootstrap.ts` `attachCustomKeyEventHandler` `return false;` — consumes a one-shot
  ctrl keystroke; normal control flow, not a failure.
- `ws-url.ts` `normalizeWsUrl` empty-input → `''` — documented normal path.
