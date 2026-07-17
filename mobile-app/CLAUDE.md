# Mobile Bridge App

Project instructions. These extend the user's global rules and MUST be followed for
every change in this repository. The rulebook and the module map are imported below —
always refer to both. Parent/umbrella context: `../CLAUDE.md`.

@docs/RULEBOOK.md
@MODULE_MAP.md
@AGENTS.md

## Quick reference

- Hybrid Expo (iOS + Android). No platform-specific code outside `src/platform/`.
- Managed/CNG only: native config (permissions, `Info.plist`, `AndroidManifest`) goes in
  `app.json`/config plugins — never hand-edit native files. `ios/`/`android/` are generated
  build output, gitignored, never committed. (`src/platform/` = platform-specific TS, not native config.)
- Clean architecture, feature-wise. See `README.md` for the layer map.
- Zustand for state; persisted for offline-critical stores.
- Every component: own directory, separate `.styles.ts`, ≤100 lines, fully prop-driven,
  styled from `src/common/theme` tokens only.
- No `useEffect` for side-effect chaining (mount/unmount only, max one per component).
- No timers. Add native/RN deps with `npx expo install`. Keep dependencies vulnerability-free.
