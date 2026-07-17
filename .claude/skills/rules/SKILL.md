---
name: rules
description: Load and enforce the repo rulebook BEFORE writing code. Reads the global rules, the target repo's RULEBOOK + SILENT-PATHS, restates the rules that apply to the pending task as a checklist, and holds every edit to them. Use when the user runs /rules or says "follow the rules" before an implementation.
---

# /rules — enforce the rulebook before implementing

This is the pre-implementation gate (the mirror of `/commit`, which is the post-implementation
gate). Run it BEFORE editing code so the rules shape the work instead of being audited after.
It writes no code by itself — it primes the rules, then binds the implementation that follows.

Repos and their rulebooks:
- `mobile-bridge-extension/` → `mobile-bridge-extension/docs/RULEBOOK.md` + `docs/SILENT-PATHS.md`
- `mobile-app/` → `mobile-app/docs/RULEBOOK.md` + `docs/SILENT-PATHS.md`

Target repo = wherever the pending change lands. If it spans both (or is unclear), load both.

---

## Phase 1 — Load the rules (always)

Read, in this order, and hold them in context for the whole implementation:
1. The umbrella `CLAUDE.md` global/working rules (concise; verify-never-assume; no comments;
   no timers; no `useEffect` side-effect chaining; named payload types; sequence via
   promises/events, never timers).
2. The target repo's `docs/RULEBOOK.md` — every section.
3. The target repo's `docs/SILENT-PATHS.md` — so any new silent path gets registered, and so
   existing ones aren't reintroduced elsewhere.

If a rule references an API contract (VS Code, Expo, a native module), VERIFY it against the
real type defs/docs before relying on it — do not implement from memory.

---

## Phase 2 — Restate the rules that apply to THIS task (GATE)

Do not start editing yet. First produce a short checklist: only the rules that the pending
change can actually violate, each as a one-line concrete commitment for this task. Pull from:

Both repos:
- No comments of any kind — names + `MODULE_MAP.md` carry intent.
- No timers (`setTimeout`/`setInterval`/`sleep`) to implement behaviour — drive off real
  events/promises.
- Sequencing (§10): default to placing B inline after `await` A; the promise-`resolve` handoff
  is the last resort only when B can't be inline; never a timer or a polled/state flag.
- Complexity (§11): `Map`/`Set` for keyed lookup / membership before an O(n) array scan.
- Silent failures (§12): any genuinely silent early `return` or swallowed `catch` gets a row
  in `docs/SILENT-PATHS.md` in the SAME change — or handle it explicitly instead.
- Named shared payload/IPC types in the shared `types` module — never inline anonymous shapes.
- No hardcoded values in logic — constants live in `*.constants.ts`.

mobile-app only:
- Hybrid: platform-specific code only under `src/platform/`, behind one interface.
- Managed Expo / CNG (§1a): native config in `app.json`/config plugins only; never hand-edit
  or commit `ios/`/`android/`.
- No `useEffect` for side-effect chaining (mount/unmount only, ≤1 per component).
- A state that a ref must mirror uses `useStateRef` (§3a) — never hand-synced state+ref.
- One component per directory: `.tsx` + separate `.styles.ts`, ≤100 lines, fully prop-driven,
  styled only from `theme` tokens (no hardcoded colors/spacing).
- Zustand for state; persisted for offline-critical state. Add native deps with `npx expo install`.

extension only:
- `BaseDisposable → BaseService`/`BaseController`; controllers declare `channel` + `actions`
  only, never re-implement dispatch/error/messaging.
- Logging through `LoggerService`, never `console.*`.
- UI (`src/ui`) holds no business logic; strict CSP + nonce; skeleton+patch render.
- Externalize `vscode` and `node-pty`; native module must match the Node ABI.

If the task is ambiguous about which rule applies, ASK before coding — do not guess.

---

## Phase 3 — Implement under the checklist

Now write the code, honouring every line of the Phase 2 checklist. While editing:
- Before each new file/function, re-check it against the checklist — do not rely on memory of
  the rules; they were just loaded for this reason.
- When editing an existing file, delete any stray comments you touch.
- Keep `MODULE_MAP.md` current as you add/change modules.

## Phase 4 — Self-check before handing back

State, in one or two lines, which checklist items the change touched and that each holds
(e.g. "no comments; no timers; new session lookup uses a `Map`; no new silent path"). If any
rule had to be bent, say so explicitly and why — never silently. Then it's ready for `/commit`,
which re-audits the same rules as the closing gate.
