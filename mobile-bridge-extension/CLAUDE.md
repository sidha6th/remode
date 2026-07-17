# Mobile Bridge Extension

Project instructions. These extend the user's global rules and MUST be followed for every
change in this repository. The rulebook and the module map are imported below — always refer
to both. Parent/umbrella context: `../CLAUDE.md`.

@docs/RULEBOOK.md
@MODULE_MAP.md

## What this repo is

VS Code extension (the machine side of Mobile Bridge). It hosts a WebSocket server inside
VS Code and exposes the machine to the phone app: real terminals (`node-pty`), filesystem
tree/read/watch, git status + live changes, and a sidebar UI for server/port control and
tunnel guidance. See `../CLAUDE.md` (umbrella) for the full product context and decisions,
and `MODULE_MAP.md` (imported above) for what each module does and how it connects.

## Quick reference

- Clean architecture, feature-wise. `BaseDisposable` → `BaseService` / `BaseController`.
- Composition root: `application.ts`. Entry: `extension.ts`. UI in `src/ui` (no logic there).
- Message protocol: inbound `{ id, channel, action, payload }`, outbound `{ id, channel,
  event, payload, error }`. Channels: `terminal`, `filesystem`, `git`.
- **No comments in code** — document modules/features in `MODULE_MAP.md`, not inline.
- No hardcoded values (use `*.constants.ts`). Named payload types in a shared `types` module.
- No timers (event/promise driven). Keep dependencies vulnerability-free.
- Verify with `npm run typecheck` + `npm run compile`. After changes, repackage + reinstall
  the VSIX so the user only reloads.
