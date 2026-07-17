# Mobile Bridge App

Hybrid Expo (iOS + Android) mobile client for the Mobile Bridge VS Code extension —
control a remote machine's terminal, filesystem tree, and git changes from the phone
over a single WebSocket connection.

## Architecture

Clean, feature-wise separation. UI (presentation) is isolated from logic
(controllers/services), and all platform-specific code is quarantined in a dedicated
layer so features stay platform-agnostic.

```
src/
├── common/                shared across features
│   ├── components/         reusable UI (each: dir + .tsx + .styles.ts)
│   ├── controllers/        zustand store factory (plain + persisted)
│   ├── services/           shared logic (e.g. socket client) [added as needed]
│   ├── helpers/ constants/ types/
│   └── theme/              design tokens — the only source of style values
├── features/
│   └── <feature>/
│       ├── presentation/   screens + sub_components (each its own dir + styles)
│       ├── controllers/    feature zustand stores
│       └── services/ helpers/ types/
├── platform/              iOS/Android implementations behind shared interfaces
│   └── <feature>/          *.types.ts · *.ts · *.ios.ts · *.android.ts · index.ts
└── navigation/            React Navigation (native stack)
```

`_template/` folders under `features/` and `platform/` are copy-ready references for
the required layout — not shipped features.

### Layer rules

- Presentation never contains business logic; it reads stores and calls services.
- A helper/component used by more than one feature is promoted to `common/`.
- Features import platform capabilities only through their interface, never a
  concrete `.ios`/`.android` file. See `src/platform/README.md`.
- Full rules: `docs/RULEBOOK.md` (imported by `CLAUDE.md`).

## Offline-first

The network (WebSocket to the extension, over LAN or a tunnel) is treated as
unreliable by design:

- **Persisted state** — Zustand stores that must survive restarts use the persisted
  factory (`createPersistedStore`) backed by AsyncStorage.
- **Cache-then-sync** — last-known file tree, git status, and terminal scrollback are
  read from cache immediately, then reconciled when the connection returns.
- **Reconnect with resume** — on reconnect the client resumes from the last sequence
  it saw, so backgrounding the app or switching networks never loses session output.
- **No UI blocked on a live socket** — every screen renders from local state first.

## Stack

- Expo SDK 57, React Native 0.86, TypeScript (strict)
- React Navigation (native stack)
- Zustand (+ persist) with AsyncStorage
- Hybrid: one codebase, no per-platform branches outside `src/platform/`

## Dependency & vulnerability policy

Runtime dependencies must be stable, Expo-compatible, cross-platform, and free of known
vulnerabilities — enforced on every add and over time. Add native/RN libraries with
`npx expo install` so versions stay compatible with the SDK.

Known accepted item: a set of **build-time-only** advisories (`xcode → uuid`) ships
inside Expo's own prebuild toolchain (`@expo/config-plugins`). They are not in the
runtime bundle and cannot be removed without breaking Expo; they clear when Expo bumps
the dependency upstream. `npm audit fix --force` must not be run.

## Run

```bash
npm install
npx expo start        # then press i (iOS) / a (Android)
```
