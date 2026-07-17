---
name: commit
description: Validated commit workflow for the Mobile Bridge mono-repo. Validates each repo's rulebook, runs unit tests, refreshes both module maps, then commits. Use when the user runs /commit or asks to commit changes here.
---

# /commit — validated commit workflow

Runs for BOTH repos (`mobile-bridge-extension`, `mobile-app`) from the mono-repo root.
Execute the phases in order. Each phase is a GATE: on any failure, print the findings and
STOP — do not continue to later phases, do not commit.

Repos and their rulebooks:
- `mobile-bridge-extension/` → `mobile-bridge-extension/docs/RULEBOOK.md`
- `mobile-app/` → `mobile-app/docs/RULEBOOK.md`

Scope: files changed vs `HEAD` (use `git status --porcelain`). If there is no prior commit,
scope is all tracked source under each repo's `src/`.

---

## Phase 1 — Rule validation (GATE)

Read each repo's `docs/RULEBOOK.md` first. Then run the automated checks below and inspect
the review checks. Collect every violation as `repo · rule · file:line`. If the list is
non-empty, print it and STOP.

### Automated checks (both repos, run per repo `src/`)

```bash
# No comments (ignore URLs and glob string literals like '**/*')
grep -rnE '(^|[^:])//|/\*' <repo>/src --include='*.ts' --include='*.tsx' | grep -vE 'https?://'
# No timers
grep -rnE '\b(setTimeout|setInterval)\b|\.sleep\(' <repo>/src --include='*.ts' --include='*.tsx'
# Typecheck must pass
( cd <repo> && npm run typecheck )
```

### mobile-app only

```bash
# File length <= 100 lines
find mobile-app/src -name '*.ts' -o -name '*.tsx' | xargs wc -l | awk '$1>100 && $2!="total"'
# Every component .tsx has a sibling .styles.ts (except index/types)
# Platform-specific APIs must live only under src/platform
grep -rnE 'Platform\.(OS|select)' mobile-app/src --include='*.ts' --include='*.tsx' | grep -v '/platform/'
# No hardcoded colors in components/styles (colors must come from theme tokens)
grep -rnE '#[0-9a-fA-F]{3,8}' mobile-app/src --include='*.tsx' --include='*.styles.ts' | grep -v 'theme/tokens.ts'
```

### extension only

```bash
# Logging must go through LoggerService, not console
grep -rnE '\bconsole\.(log|warn|error|info)\b' mobile-bridge-extension/src
```

### Review checks (inspect the files; STOP if clearly violated)

- `useEffect`: allowed only for mount/unmount, at most one per component, never to react to
  state and trigger an action. Grep `useEffect`, open each, confirm.
- No hardcoded values in logic (ports, channels, actions, shells, URLs, commands live in
  `*.constants.ts`).
- Shared socket/payload shapes are named types in a shared `types` module, not inline
  anonymous object types.
- A helper/component used by more than one feature must live under `common/`.

A match inside a string literal (e.g. a glob `'**/*'`) is not a comment — do not flag it.

---

## Phase 2 — Unit tests (GATE)

Run pure-logic unit tests for both repos. If a repo has no test runner yet, set one up with
stable, non-vulnerable tooling, then continue:
- extension: `vitest` with a mocked `vscode` (test the pure logic — `message.helper`,
  `message-router`, `forwarding` provider `statusFor`, `config` parsing, `terminal.service`
  map ops with `node-pty` mocked).
- mobile-app: `jest-expo` (+ `@testing-library/react-native`) for stores (persisted store
  behaviour), helpers/services, and component render smoke tests.

Write or update tests for every module changed in scope (Phase 1). Then run all tests:

```bash
( cd mobile-bridge-extension && npm test )
( cd mobile-app && npm test )
```

If any test fails, print the failures and STOP.

---

## Phase 3 — Refresh module maps

Only after Phases 1 and 2 pass. Update both maps to reflect modules added, changed, or
removed in this change set:
- `mobile-bridge-extension/MODULE_MAP.md`
- `mobile-app/MODULE_MAP.md`

Keep the existing format (what · connects-to · why, plus the data-flow section). Do not add
comments to code — the map is the documentation.

---

## Phase 4 — Commit (mono-repo root)

Stage and commit from the mono-repo root (covers both repos):

```bash
git add -A
```

- If the repo already has commits and the current branch is the default (`main`/`master`),
  create a working branch first, then commit.
- Message: a concise summary line, then a body noting validation passed, tests run/passed,
  and maps refreshed. End with the trailer:

```
Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
```

Do not push. Report the commit hash and a one-line summary of what each phase found.
