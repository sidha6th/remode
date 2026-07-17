# Module map — remode

Umbrella workspace for a two-part system: control a machine's VS Code remotely from a
phone (terminal, files, git) over one WebSocket connection.

```
remode/
├── mobile-bridge-extension/   VS Code extension — the SERVER side (runs on the machine)
└── mobile-app/                Expo React Native app — the CLIENT side (runs on the phone)
```

## mobile-bridge-extension/ — the machine side

VS Code extension (TypeScript, esbuild, node-pty + ws). Hosts a WebSocket server inside
VS Code and exposes the machine to the phone.

- **Does:** WebSocket server; real terminals via `node-pty`; filesystem tree/read/watch;
  git status + live changes; a sidebar UI (activity-bar webview) for server port control
  and tunnel guidance.
- **Entry:** `src/extension.ts` → `src/application.ts` (composition root).
- **Features:** `src/features/{connection,terminal,filesystem,git,forwarding}`.
- **UI:** `src/ui/{sidebar,webview}` (separated from logic).
- **Docs:** `mobile-bridge-extension/README.md`.
- **Status:** built, typechecks, installed in the user's VS Code. Runs on `ws://127.0.0.1:4599`.

## mobile-app/ — the phone side

Expo SDK 57 / RN 0.86 hybrid app (iOS + Android). Clean, feature-wise architecture.

- **Does (planned):** mobile-native UI to drive the extension — terminal (xterm.js in a
  WebView), file tree, git diff review, editor.
- **Structure:** `src/{common,features,platform,navigation}`; platform-specific code
  quarantined in `src/platform/`.
- **Rules:** `mobile-app/docs/RULEBOOK.md` (imported by `mobile-app/CLAUDE.md`).
- **Docs:** `mobile-app/README.md`.
- **Status:** scaffold only (no features yet). Typechecks. Boots to a placeholder screen.

## Per-repo module maps

Each repo has its own feature-level map (what each module does, how it connects, why):

- `mobile-bridge-extension/MODULE_MAP.md`
- `mobile-app/MODULE_MAP.md`

See `CLAUDE.md` in this directory for the full project understanding, decisions, and roadmap.
