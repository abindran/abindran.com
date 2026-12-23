---
status: Approved
---

# Plan: Activity heatmap (LeetCode, Blog, HTB)

## Source spec

[Spec 007 Activity heatmap](spec.md), `status: Delivered`
after Gate 12. The owner's Gate 2 / Gate 4 words were:
Explicitly approved Gate 2 with ALL 8 recommended defaults
from the PRD, and approved proceeding through Spec and
Plan (we will pause after Plan for owner review + LeetCode
username / optional HTB config before Gate 7 Feature). See
[status](status.md).
PRD: [PRD 007](../../prd/007-activity-heatmap/prd.md),
`status: Delivered`.

This plan adds no work the spec does not require.
Schemas, window geometry, intensity thresholds, producer
contracts, and UI copy come from the approved Spec; they
are not restated here except where this plan names exact
files, export names, workflow details, and HTB JSON field
locks. Tools come from
[tech stack](../../project/tech-stack.md). Gates come from
[workflow](../../_shared/workflow.md). Git rules come from
[git](../../_shared/skills/git/SKILL.md). Comment rules
come from [AI root](../../AI_ROOT.md): no inline or
explanatory comments; TSDoc on exports only. Design values
come from [design source](../../design/README.md). Heatmap
intensity leaves already landed with the Spec in
`SDD/design/tokens/tokens.json` and `SDD/design/DESIGN.md`;
Implement MUST NOT invent competing hex values.

Requirements: `REQ-HEAT-001` through `REQ-HEAT-010`. Ten
IDs. Shipped `REQ-MAIN-001` stays; its homepage section
list revises at Gate 12 Deliver (step D1) without recycling
the ID.

## Approach

### Gates and ordering

After the owner approves this plan at Gate 6, Gate 7
(Tasks) splits it into ordered tasks in `tasks.md`, each
naming a requirement ID, from the
[tasks template](../../_shared/templates/tasks.md). This
plan does not write `tasks.md`. Gate 8 does not start
before Gate 7 is done.

Pause after Gate 6 for owner review. Before Gate 7 Feature
starts, the owner supplies public `leetcodeUsername` and
optional HTB (`htbUserId` + CI secret `HTB_APP_TOKEN`).
Empty committed config and empty committed snapshot MUST
remain valid: Blog-only Cumulative, LeetCode/HTB
unavailable states, and the rest of the homepage still
render. Filling config is owner-supplied data, not Spec
widening.

One implementation pull request after Gate 7:

| Wave | Branch | Pull request title | Requirements |
| --- | --- | --- | --- |
| A | `feature__007_activity_heatmap` | `[FEATURE] Add activity heatmap to abindran.com` | `REQ-HEAT-001` … `REQ-HEAT-010` |

Gate 8 (Implement) is steps I1–I6. Gate 9 (Tests) is
step T1. Gate 12 (Deliver) is step D1. Spec, Plan, Tasks,
and status stay under `SDD/prd/007-activity-heatmap/`
until Gate 12 moves them to
`SDD/specs/007-activity-heatmap/` (same path rule as
001–006). The PRD stays under `SDD/prd/` and is not edited
after it is `Delivered`.

At the start of Gate 8, set `Current phase: Implement` in
`status.md`. That activates `REQ-HEAT-001` …
`REQ-HEAT-010` for `pnpm traceability` while the Spec
still lives under `SDD/prd/`
(`scripts/traceability/check.ts` already reads active
`SDD/prd/*/spec.md`). Do not move the Spec to
`SDD/specs/` before Gate 12.

Nothing is pushed until the T1 verify table is green. The
feature pull request opens at Gate 11, per
[git](../../_shared/skills/git/SKILL.md). Tests ship in
the same pull request as the implementation, per
[traceability](../../_shared/traceability.md).
`scripts/traceability/check.ts` is not modified.

### Working rules

- One commit per step. `git status` shows only that
  step's files before the commit.
- No inline or explanatory comments. TSDoc on exports
  only when an export needs a public contract note.
- No new dependency. Exact versions stay. No `^` or `~`.
  Do not add a LeetCode or HTB npm client. Upstream calls
  use runtime `fetch` only inside the snapshot producer.
- Do not add `@astrojs/react` or any client framework.
  View switching uses a small vanilla script (same style
  as the shipped theme toggle `is:inline` pattern), or an
  Astro-friendly script module with no new package.
- `SDD/design/` stays untouched during Feature Implement.
  `git diff` of `SDD/design/` against the implementation
  base is empty. Heatmap tokens already exist from Spec.
- CSS for Activity lives only under
  `apps/main/src/styles/` (extend `theme.css` and/or add
  `activity.css` imported from `BaseLayout.astro`). No
  `<style>` block, no `style` attribute, no hard-coded
  heatmap hex / `rgb(` / `hsl(` / named colors, no
  `var(--token, fallback)`.
- The `apps/main` Astro build MUST NOT call
  `leetcode.com` or `hackthebox.com`. The browser MUST
  NOT call those hosts. Only `scripts/activity/snapshot.ts`
  performs those fetches.
- Do not change Hero, Projects, Latest posts, Connect,
  PageHeader, or Blog nav behavior beyond inserting the
  Activity section in Spec order.
- Do not edit Delivered `003-main-site` homepage section
  lists before step D1.
- A scratch file used to prove a failure is deleted in
  the same step.
- IF a step needs a direct dependency this plan does not
  name, stop and ask the owner. Do not add it.

### Plan-named files

| Path | Role |
| --- | --- |
| `apps/main/src/data/activity-config.json` | Committed non-secret config (`leetcodeUsername`, `htbUserId`); empty strings by default, or owner-filled values when already supplied |
| `apps/main/src/data/activity-snapshot.json` | Committed LeetCode + HTB snapshot the static build embeds; ships with Spec empty schema |
| `apps/main/src/lib/activity-config.ts` | Load / trim / validate activity config (no network); honors optional `ACTIVITY_CONFIG_PATH` |
| `apps/main/src/lib/activity-snapshot.ts` | Load / validate snapshot JSON (no network); honors optional `ACTIVITY_SNAPSHOT_PATH` |
| `apps/main/src/lib/activity-window.ts` | Grid calendar helpers: `windowEnd`, `endWeekSunday`, `startWeekSunday`, eligible vs padding days, 52×7 cell list |
| `apps/main/src/lib/activity-intensity.ts` | Count → level `0`–`4` per Spec thresholds |
| `apps/main/src/lib/activity-blog.ts` | Build-time Blog day map from `loadEntries` (posts/notes/chapters, `draft: false`) |
| `apps/main/src/lib/activity-merge.ts` | Per-day LeetCode/Blog/HTB + Cumulative counts; All breakdown; streaks / active days |
| `apps/main/src/lib/activity-model.ts` | Assemble the view model the UI embeds (no network) |
| `apps/main/src/components/Activity.astro` | Activity section markup: heading, view switcher, metrics, grid shell, unavailable copy |
| `apps/main/src/scripts/activity-heatmap.ts` | Client view switcher + tooltip/focus detail (no fetch to LeetCode/HTB) |
| `apps/main/src/styles/activity.css` | Activity chrome + cell fills via `--color-heatmap-*` / `--color-dark-heatmap-*` only |
| `apps/main/src/pages/index.astro` | Insert `<Activity />` after Latest posts, before Connect |
| `apps/main/src/layouts/BaseLayout.astro` | Import `activity.css` beside `theme.css` |
| `scripts/activity/snapshot.ts` | Server-side snapshot producer (Node, repository root) |
| `.github/workflows/activity-snapshot.yml` | Scheduled + `workflow_dispatch` producer; opens/updates a docs PR with refreshed snapshot when changed |
| `tests/activity/snapshot.test.ts` | Producer / config / HTB / LeetCode Vitest |
| `tests/main/activity-grid.test.ts` | Grid geometry Vitest |
| `tests/main/activity-intensity.test.ts` | Intensity thresholds Vitest |
| `tests/main/activity-blog.test.ts` | Blog counting Vitest |
| `tests/main/activity-merge.test.ts` | Cumulative merge + breakdown Vitest |
| `tests/main/activity-metrics.test.ts` | Streak / active-day Vitest |
| `tests/main/activity-degrade.test.ts` | Unavailable / Blog-only Cumulative Vitest |
| `tests/main/activity-section.test.ts` | Section model / default view Vitest |
| `automation/main/activity.spec.ts` | Playwright section order, switcher, a11y, merge/metrics fixtures, light/dark token checks, degrade chrome |
| `automation/main/home.spec.ts` | Extend order assertions for five sections |
| `automation/fixtures.ts` | Add `mainActivity` → `tests/fixtures/main-activity-dist` port `4819`; add `mainActivityEmpty` → `tests/fixtures/main-activity-empty-dist` port `4820` |
| `apps/main/astro.activity-fixture.config.mjs` | Filled fixture Astro config: `outDir` `../../tests/fixtures/main-activity-dist`, `cacheDir` `./node_modules/.astro-activity-fixture` |
| `apps/main/astro.activity-empty-fixture.config.mjs` | Empty fixture Astro config: `outDir` `../../tests/fixtures/main-activity-empty-dist`, `cacheDir` `./node_modules/.astro-activity-empty-fixture` |
| `apps/main/package.json` | Scripts `build:activity-fixture` and `build:activity-empty-fixture` (cwd `apps/main`) |
| `tests/fixtures/main-activity/` | Filled sources: snapshot streak `12` / combined `3`, config, `blog-content/` |
| `tests/fixtures/main-activity-empty/` | Empty sources: Spec-empty snapshot + empty config (+ minimal blog root if build requires it) |
| `tests/fixtures/main-activity-dist/` | Filled fixture dist; gitignored; rebuilt in CI/local |
| `tests/fixtures/main-activity-empty-dist/` | Empty fixture dist; gitignored; rebuilt in CI/local |
| `.gitignore` | Add both `tests/fixtures/main-activity-dist/` and `tests/fixtures/main-activity-empty-dist/` |
| `tests/main/activity-build-network.test.ts` | Tagged no-build-network Vitest for Activity helpers |
| `tests/config/playwright-config.test.ts` | Extend `[REQ-HAR-006]` for `mainActivity`/`4819` and `mainActivityEmpty`/`4820`; update `seo:check` pin |
| `tests/ci/workflow.test.ts` | Extend `[REQ-HAR-008]` `JOB_COMMANDS` for both activity fixture builds on `e2e` and `seo` |
| `SDD/specs/003-main-site/spec.md` | Gate 12 only: `REQ-MAIN-001` five-section prose |
| `SDD/prd/007-activity-heatmap/{spec,plan,tasks,status}.md` → `SDD/specs/007-activity-heatmap/` | Gate 12 move |

Root `package.json` gains:

- `activity:snapshot`:
  `node --disable-warning=ExperimentalWarning scripts/activity/snapshot.ts`
  (default out = committed snapshot path; optional env
  `ACTIVITY_SNAPSHOT_OUT` overrides the write path for
  scratch / Vitest verify without touching the committed
  file)
- `activity:build-fixture`:
  `pnpm --filter @abindran/main build:activity-fixture`
- `activity:build-empty-fixture`:
  `pnpm --filter @abindran/main build:activity-empty-fixture`

Also extend root `seo:check` so it runs
`pnpm activity:build-fixture` and
`pnpm activity:build-empty-fixture` before
`pnpm seo:test`.

`apps/main/package.json` script `build:activity-fixture`
(cwd `apps/main`; same relative style as shipped blog
`build:fixture`). Exact command:

```text
ACTIVITY_SNAPSHOT_PATH=../../tests/fixtures/main-activity/activity-snapshot.json \
ACTIVITY_CONFIG_PATH=../../tests/fixtures/main-activity/activity-config.json \
BLOG_CONTENT_ROOT=../../tests/fixtures/main-activity/blog-content \
node --disable-warning=ExperimentalWarning ../../scripts/og/generate.ts && \
ACTIVITY_SNAPSHOT_PATH=../../tests/fixtures/main-activity/activity-snapshot.json \
ACTIVITY_CONFIG_PATH=../../tests/fixtures/main-activity/activity-config.json \
BLOG_CONTENT_ROOT=../../tests/fixtures/main-activity/blog-content \
astro build --config astro.activity-fixture.config.mjs
```

(OG generate prepend matches production `build`; keep the
three env vars on both steps.)

`build:activity-empty-fixture` is the same shape with
`../../tests/fixtures/main-activity-empty/...` paths and
`astro.activity-empty-fixture.config.mjs`.

Loader resolve rules (I1):

- Default committed files resolve from the repository
  root (same style as shipped `contentRoot` /
  `projectsRoot` defaults), not from `apps/main` cwd, so
  `astro build` for `@abindran/main` still finds
  `apps/main/src/data/activity-*.json`.
- Relative `ACTIVITY_SNAPSHOT_PATH` /
  `ACTIVITY_CONFIG_PATH` overrides resolve from
  `process.cwd()` only, matching shipped
  `BLOG_CONTENT_ROOT`. Absolute overrides stay absolute.

### Shared expectations

- **Empty-first ship.** I1 commits Spec-exact empty
  snapshot and empty-or-owner-filled config. The Feature
  PR keeps committed
  `apps/main/src/data/activity-snapshot.json` at the Spec
  empty schema through T1 (both `available` false), even
  when `leetcodeUsername` is filled. Live LeetCode/HTB
  data lands later via the I6 docs PR. HTB may stay empty
  forever. LeetCode username fills only when the owner
  provides it (before or during Gate 8); otherwise leave
  `""`.
- **Config trim.** `leetcodeUsername` / `htbUserId` are
  configured iff `String.prototype.trim` yields
  non-empty. Producer and build use trimmed values.
  Unknown keys fail validation.
- **HTB configured (producer only).** Both trimmed
  `htbUserId` and trimmed `process.env.HTB_APP_TOKEN` are
  non-empty. Partial sets are unconfigured.
- **HTB upstream JSON (Plan lock).** Successful response
  is a JSON object with `info` an array (missing/`null`
  → treat as empty array). Each element is an object.
  Activity type field: prefer string `object_type`; IF
  absent or not a string, THEN string `type`. Map when
  the lowercased type is exactly one of `machine`,
  `challenge`, `fortress`, `endgame`. Date field: string
  `date` parsed as an ISO-8601 instant (or date-only
  `YYYY-MM-DD`); convert to UTC `YYYY-MM-DD`. Ignore
  items with unknown type or unparseable date. Do not
  require other fields.
- **LeetCode GraphQL.** Exact `POST`
  `https://leetcode.com/graphql`,
  `content-type: application/json`, body selecting
  `matchedUser(username: …) { userCalendar { activeYears
  streak totalActiveDays submissionCalendar } }` per
  Spec. Parse string or object `submissionCalendar`.
  Year argument only when needed to fill the window;
  merge maps. Injectable `fetchImpl` for tests.
- **Producer exit.** Always write snapshot and exit `0`
  when IO succeeds, even if LeetCode and/or HTB are
  unavailable. Non-zero only on config/snapshot IO or
  unexpected script failure (`activity: <location>:
  <reason>` on stderr). Error strings MUST NOT include
  `HTB_APP_TOKEN`.
- **No token leakage.** `HTB_APP_TOKEN` never appears in
  committed files, client HTML, or browser network
  responses. Snapshot schema has no token field.
- **View switcher.** Visible labels in order: `All`,
  `LeetCode`, `Blog`, `Hack The Box`. Accessible name for
  All: `All (Cumulative)`. Default: All. Switch updates
  grid + metrics without full navigation and without
  client upstream fetches. Touch targets meet
  `min-height` / `min-width` `var(--spacing-touch)`.
- **Grid.** Exactly 52 Sunday-start columns, Sunday→
  Saturday rows, Spec eligible vs padding rules. Padding
  cells level `0`, not keyboard-focusable.
- **Intensity.** Spec table only; fills use
  `var(--color-heatmap-N)` / dark leaves under
  `:root[data-theme="dark"]` and
  `@media (prefers-color-scheme: dark)` the same way
  other main colors switch.
- **Unavailable copy.** Clear empty/unavailable text on
  LeetCode and HTB source views when `available` is
  false or unconfigured. HTB may note limited history
  when `limitedHistory` is true. Never throw away the
  pre-rendered homepage.
- **Workflow freshness.** Cron `0 6 * * *` (06:00 UTC
  daily) plus `workflow_dispatch`. The workflow NEVER
  commits or pushes to `main`. When the snapshot changes,
  it opens or updates a squash-ready docs PR on branch
  `docs__activity_heatmap_snapshot` titled
  `[DOCS] Refresh activity heatmap snapshot`, using
  secret `ACTIVITY_SNAPSHOT_TOKEN` so `pull_request` CI
  runs. The owner merges after `CI / ci-pass`. See I6.
- **Fixture e2e path.** Production `siteUrl("main")`
  serves `apps/main/dist` (whatever snapshot is
  committed on that branch — empty in the Feature PR;
  may be live after an I6 refresh merges). Do not assert
  LeetCode/HTB unavailable copy on `siteUrl("main")`.
  Filled geometry/merge/metrics cases use
  `siteUrl("mainActivity")` at port `4819` from
  `pnpm activity:build-fixture`. Unavailable/degrade
  chrome for `REQ-HEAT-010` uses
  `siteUrl("mainActivityEmpty")` at port `4820` from
  `pnpm activity:build-empty-fixture` (Spec-empty
  snapshot). Every Playwright entry that starts `SITES`
  (`e2e`, `seo`, local `seo:check`) runs both fixture
  builds first.
- **Snapshot deploy freshness.** I6 docs PRs use change
  type `docs` (release bump `none`). They update the
  committed snapshot on `main` only. A docs-only range
  creates no release tag and deploys nothing, even if
  the owner dispatches the release workflow. The live
  site embeds the new snapshot only when a later
  bump-worthy release build runs (`feature`,
  `enhancement`, `bugfix`, `hotfix`, or `build`, or an
  owner-decided major) whose tag includes that `main`
  commit. Redeploying an older tag does not pick up a
  newer snapshot. Spec freshness is the committed file
  plus “site embeds committed snapshot when that release
  build runs.”

### I1. Empty config + empty snapshot + loaders

Goal: commit Spec-shaped empty data files and pure load
helpers so the rest of Implement can embed snapshot +
config with HTB/LeetCode unconfigured.

At the start of Gate 8, before other I commits, set
`Current phase: Implement` in `status.md`.

Files:

- Create `apps/main/src/data/activity-config.json` with
  exact Spec empty object (`leetcodeUsername` `""`,
  `htbUserId` `""`). IF the owner has already provided
  values before Gate 8, write those trimmed strings in
  this commit instead; empty remains valid.
- Create `apps/main/src/data/activity-snapshot.json` with
  the Spec exact empty schema example
  (`leetcode.available` false, `htb.available` false,
  empty `days`, `generatedAt`
  `2026-12-21T12:00:00.000Z`, `windowEnd` `2026-12-21`)
  until a later producer run refreshes them.
- Create `apps/main/src/lib/activity-config.ts` exports
  (TSDoc on exports): load JSON from the default
  committed path under the repository root
  (`apps/main/src/data/activity-config.json`), or from
  `process.env.ACTIVITY_CONFIG_PATH` when set (absolute,
  or relative to `process.cwd()` only — same override
  rule as shipped `BLOG_CONTENT_ROOT`); reject unknown
  keys; trim fields; expose `leetcodeConfigured` /
  `htbUserIdConfigured` booleans.
- Create `apps/main/src/lib/activity-snapshot.ts`
  exports: load JSON from the default committed path
  under the repository root
  (`apps/main/src/data/activity-snapshot.json`), or from
  `process.env.ACTIVITY_SNAPSHOT_PATH` when set (same
  cwd-relative override rule); validate required shape /
  types; expose typed snapshot. No network.
- Do not call LeetCode or HTB. Do not edit homepage UI
  yet.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| Search new loaders for `leetcode.com` / `hackthebox.com` / `fetch(` | No match |
| `git diff -- SDD/design` | Empty |
| `pnpm traceability` | Non-zero once phase is Implement. Expected until T1 |

Requirements: `REQ-HEAT-003`, `REQ-HEAT-005`,
`REQ-HEAT-010`.

Risk and rollback:

- Empty snapshot must remain build-safe forever when HTB
  stays unconfigured.
- Rollback: revert the I1 commit.

### I2. Window, intensity, merge, metrics (pure)

Goal: pure helpers for grid geometry, intensity, Blog-free
merge inputs, streaks, and All breakdown.

Files:

- Create `apps/main/src/lib/activity-window.ts`:
  exports that, given `windowEnd` `YYYY-MM-DD`, return
  `endWeekSunday`, `startWeekSunday`, ordered 364 cell
  descriptors (`date`, `column`, `row`, `eligible` |
  `padding`), and eligible-day membership checks. Lock
  Spec fixture: `windowEnd` `2026-12-21` →
  `endWeekSunday` `2026-12-20`, `startWeekSunday`
  `2025-12-28`.
- Create `apps/main/src/lib/activity-intensity.ts`:
  `intensityLevel(n)` → `0`–`4` per Spec thresholds.
- Create `apps/main/src/lib/activity-merge.ts`:
  per-day counts from snapshot maps + Blog map;
  Cumulative sum; All breakdown rules; computed streak
  ending on `windowEnd`; window active days; LeetCode
  metrics prefer snapshot `streak` /
  `totalActiveDays` when `available`.
- Do not read blog content in this step (accept Blog map
  as input). Do not edit CSS or Astro pages.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| Manual / temporary fixture calls matching Spec numbers (scratch deleted before commit) | Geometry + intensity + streak cases hold |
| `git diff -- SDD/design` | Empty |

Requirements: `REQ-HEAT-002`, `REQ-HEAT-006`,
`REQ-HEAT-007`, `REQ-HEAT-009`.

Risk and rollback:

- Do not use `windowEnd - 363` as the older bound;
  grid-first Sunday math only.
- Rollback: revert the I2 commit.

### I3. Blog day map + activity view model

Goal: build-time Blog counts from first-party content and
a single view-model assembler the UI embeds.

Files:

- Create `apps/main/src/lib/activity-blog.ts`:
  use `loadEntries` from
  `apps/blog/src/lib/entries.ts` (same cross-app style as
  `latest-posts.ts`). Count `post`, `note`, and `chapter`
  with `draft: false` only; one unit per `publishedAt`
  UTC day; ignore series index; ignore days outside
  eligible range for the given `windowEnd`.
- Create `apps/main/src/lib/activity-model.ts`:
  load config + snapshot + Blog map; build per-view day
  arrays, metrics, unavailable flags, and tooltip/breakdown
  strings for embedding. No `fetch`.
- Optional fixture root parameter for tests (mirror
  `latestPosts(root?)`).

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| Search `activity-blog.ts` / `activity-model.ts` for `leetcode.com` / `hackthebox.com` | No match |
| `git diff -- SDD/design` | Empty |

Requirements: `REQ-HEAT-004`, `REQ-HEAT-006`,
`REQ-HEAT-007`, `REQ-HEAT-010`.

Risk and rollback:

- Series index documents must not increment Blog counts.
- Rollback: revert the I3 commit.

### I4. Snapshot producer

Goal: server-side LeetCode + HTB producer that can write
the committed snapshot path (used by I6) or an injectable
scratch path (used by I4 verify / Vitest); root script
entry. Feature PR keeps the committed file Spec-empty.

Files:

- Create `scripts/activity/snapshot.ts` that:
  - Reads config from the default committed path, or from
    `ACTIVITY_CONFIG_PATH` when set (same cwd-relative
    override rule as loaders).
  - Resolves `HTB_APP_TOKEN` from `process.env` only.
  - Computes `generatedAt` / `windowEnd` (UTC day of
    `generatedAt`).
  - Fetches LeetCode when username configured; degrades
    per Spec on failure / null `matchedUser`.
  - Fetches HTB when both id + token configured; maps
    Plan-locked JSON; sets `limitedHistory` per Spec;
    degrades per Spec on failure / unconfigured.
  - Filters day maps to eligible days only.
  - Writes snapshot JSON with stable key order matching
    Spec. Default out path is
    `apps/main/src/data/activity-snapshot.json`. IF
    `process.env.ACTIVITY_SNAPSHOT_OUT` is set
    (absolute, or relative to `process.cwd()`), THEN
    write there instead (scratch / Vitest). Optional
    injectable out/config paths in the exported API
    mirror that env for tests.
  - Accepts injectable `fetchImpl`, `now`, and optional
    output / config paths for Vitest and local verify.
  - NEVER writes the token into the file or stderr.
- Edit root `package.json` scripts to add
  `activity:snapshot` as named above.
- Do not call the producer from `apps/main` `build` /
  `dev` scripts.
- Create
  `tests/fixtures/main-activity-empty/activity-config.json`
  (and matching Spec-empty
  `tests/fixtures/main-activity-empty/activity-snapshot.json`
  if helpful) with empty username/id so I4 CLI verify can
  set `ACTIVITY_CONFIG_PATH` without waiting for T1.
  T1 still completes the empty fixture tree
  (`blog-content/`, Astro configs, dist builds).
- Feature-PR commit rule: keep committed
  `apps/main/src/data/activity-snapshot.json` at the Spec
  empty schema. I4 verify MUST write to a temp/scratch
  output path (or restore the empty schema before
  commit). Do not leave a live LeetCode/HTB snapshot
  committed in the Feature PR even when config username
  is filled.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| `ACTIVITY_CONFIG_PATH=tests/fixtures/main-activity-empty/activity-config.json ACTIVITY_SNAPSHOT_OUT=/tmp/activity-snapshot-verify.json pnpm activity:snapshot` (empty fixture config; HTB unconfigured; no live upstream) | Exit `0`; scratch file has both `available` false; committed snapshot/config unchanged. Live-username fetch paths are covered only in Vitest with injectable `fetchImpl`, never by this CLI row. |
| Search `apps/main` build scripts for `activity:snapshot` / `leetcode.com` | No match |
| `git diff -- apps/main/src/data/activity-snapshot.json` after verify | Empty (still Spec empty schema) |
| `git diff -- SDD/design` | Empty |

Requirements: `REQ-HEAT-003`, `REQ-HEAT-005`,
`REQ-HEAT-010`.

Risk and rollback:

- Producer must not fail the whole run when one upstream
  fails.
- I4 CLI verify always uses empty fixture config via
  `ACTIVITY_CONFIG_PATH`, so an owner-filled committed
  username cannot force a live LeetCode call in that row.
- Rollback: revert the I4 commit.

### I5. Activity UI + homepage wire-up

Goal: visible Activity section with switcher, metrics,
grid, tooltips/focus, token styling, and degrade states,
including LeetCode, Blog, and Hack The Box source views
fed only from the embedded model (snapshot + Blog).

Files:

- Create `apps/main/src/components/Activity.astro`:
  `h2` `Activity`; view switcher; metrics region; 52-week
  grid; unavailable/empty copy for LeetCode/HTB when not
  available; Blog and Cumulative views from the model;
  embed JSON view model for the client script. Section
  `aria-labelledby="home-activity-heading"`. Keep markup
  and embedded JSON compact so production homepage HTML
  stays under the shipped `SEO_ASSET_BUDGET` homepage
  HTML cap (30 KiB). Prefer one shared day array plus
  per-view count maps (or equivalent) over four full
  364-cell clones. Do not raise the SEO cap.
- Create `apps/main/src/scripts/activity-heatmap.ts`
  (loaded from Activity / layout without new deps):
  switch views; update metrics + cell levels + a11y names;
  pointer hover and keyboard focus both reveal date +
  counts with visible focus styles; zero `fetch` to
  LeetCode/HTB. Padding cells remain non-focusable.
- Create `apps/main/src/styles/activity.css` using only
  generated custom properties (heatmap intensity +
  existing spacing/radius/color chrome). Import from
  `BaseLayout.astro`.
- Edit `apps/main/src/pages/index.astro` to render
  `<Activity />` after `<LatestPosts />` and before
  `<Connect />`.
- Keep Blog nav and other sections unchanged.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| `pnpm lint:styles`, `pnpm lint:design-values` | Exit `0`; Activity CSS intensity fills use `var(--color-heatmap-*)` / `var(--color-dark-heatmap-*)` only |
| `pnpm build` (at least `@abindran/main`) | Exit `0` with Spec-empty committed snapshot |
| `pnpm seo:check` (after Activity UI lands; uses production main build) | Exit `0`; no `SEO_ASSET_BUDGET` on `/` |
| Search Activity client script for `leetcode.com` / `hackthebox.com` / `HTB_APP_TOKEN` | No match |
| `git diff -- SDD/design` | Empty |

Requirements: `REQ-HEAT-001`, `REQ-HEAT-002`,
`REQ-HEAT-003`, `REQ-HEAT-004`, `REQ-HEAT-005`,
`REQ-HEAT-006`, `REQ-HEAT-007`, `REQ-HEAT-008`,
`REQ-HEAT-009`, `REQ-HEAT-010`.

Risk and rollback:

- Default view MUST be All; accessible name
  `All (Cumulative)`.
- Color is not the only intensity channel: tooltip /
  accessible name carries date + counts (`REQ-HEAT-008` /
  WCAG 1.4.1).
- Homepage HTML must stay ≤ 30 KiB under
  `SEO_ASSET_BUDGET`; compact the embedded model.
- Rollback: revert the I5 commit.

### I6. Scheduled snapshot workflow

Goal: at-least-daily CI refresh of the committed snapshot
plus manual dispatch; optional HTB token from secrets;
land updates only via a docs PR (never push to `main`);
ensure that PR starts `CI / ci-pass`.

Files:

- Create `.github/workflows/activity-snapshot.yml`:
  - `on.schedule`: cron `0 6 * * *` (06:00 UTC).
  - `on.workflow_dispatch`: enabled.
  - `permissions.contents: write` and
    `pull-requests: write`.
  - Job on `ubuntu-24.04`: checkout using
    `token: ${{ secrets.ACTIVITY_SNAPSHOT_TOKEN }}` (not
    the default `GITHUB_TOKEN`), setup Node from
    `.nvmrc`, corepack, pnpm install `--frozen-lockfile`,
    run `pnpm activity:snapshot` with env
    `HTB_APP_TOKEN: ${{ secrets.HTB_APP_TOKEN }}` (empty
    secret ⇒ HTB unconfigured; job still succeeds).
  - IF `apps/main/src/data/activity-snapshot.json`
    changed, THEN commit on branch
    `docs__activity_heatmap_snapshot` (create or reset
    that branch from the workflow’s base `main`) and
    open or update a pull request titled
    `[DOCS] Refresh activity heatmap snapshot` targeting
    `main`, authenticated with
    `ACTIVITY_SNAPSHOT_TOKEN` so the `pull_request`
    event runs `.github/workflows/ci.yml` and
    `CI / ci-pass` can go green.
  - Fill the default pull request template: Spec path
    (`SDD/prd/007-activity-heatmap/spec.md` or shipped
    `SDD/specs/007-activity-heatmap/spec.md` after
    Deliver); Requirements `REQ-HEAT-003`,
    `REQ-HEAT-005`, `REQ-HEAT-010`; Summary (refresh
    committed snapshot; note `generatedAt` /
    `windowEnd`); QA pointing at Spec Given/When/Then
    for those REQs (producer refresh / degrade);
    Validation copied from the feature status table
    (CI). The owner squash-merges after `CI / ci-pass`.
    Live embed waits for a later bump-worthy release
    (docs-only dispatch creates no tag). The workflow
    MUST NOT push commits to `main`. The agent does not
    merge.
  - IF `ACTIVITY_SNAPSHOT_TOKEN` is missing or empty, the
    job fails immediately with a one-line stderr reason
    naming that secret (no token value), including when
    the snapshot file is unchanged. Owner-only configures
    it before the workflow can succeed.
  - IF the file is unchanged, THEN exit successfully with
    no branch update and no PR.
  - Do not run `apps/main` Astro build network fetches.
  - Do not print `HTB_APP_TOKEN` or
    `ACTIVITY_SNAPSHOT_TOKEN`.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm format:check` | Exit `0` |
| Workflow YAML presents cron `0 6 * * *` and `workflow_dispatch` | Holds |
| Workflow runs `pnpm activity:snapshot` and references `secrets.HTB_APP_TOKEN` and `secrets.ACTIVITY_SNAPSHOT_TOKEN` | Holds |
| Workflow opens/updates `docs__activity_heatmap_snapshot` + `[DOCS] Refresh activity heatmap snapshot` via `ACTIVITY_SNAPSHOT_TOKEN` and never pushes to `main` | Holds |
| `git diff -- SDD/design` | Empty |

Requirements: `REQ-HEAT-003`, `REQ-HEAT-005`,
`REQ-HEAT-010` (freshness / degrade path).

Risk and rollback:

- Empty `HTB_APP_TOKEN` must not fail the job.
- Missing or empty `ACTIVITY_SNAPSHOT_TOKEN` fails the
  job so CI is never skipped silently.
- Snapshot freshness depends on the owner merging the
  docs PR (or enabling auto-merge); document under
  Owner-only.
- Rollback: revert the I6 commit.

### T1. Tests (Gate 9)

Goal: every Spec unit-test verification plan row and
traceability matrix cell is covered with tagged tests.
Do not weaken a requirement so a test passes. Cover
accessibility and light/dark heatmap token usage in
Playwright.

Files:

- Create `tests/activity/snapshot.test.ts`:
  - `[REQ-HEAT-003]` config trim / empty ⇒ LeetCode
    unconfigured; string `submissionCalendar` parse;
    timestamp → UTC day; window filter; null
    `matchedUser` / thrown fetch ⇒ `available: false`,
    file still written; injectable fetch asserts
    `https://leetcode.com/graphql` only from producer.
  - `[REQ-HEAT-005]` HTB Bearer header; machine /
    challenge / fortress / endgame mapping via Plan-
    locked `object_type`/`type` + `date`; token absent
    from snapshot text; unconfigured / upstream error ⇒
    `available: false`; `limitedHistory` empty ⇒ false;
    oldest after `startWeekSunday` ⇒ true; oldest on /
    before ⇒ false.
  - `[REQ-HEAT-010]` LeetCode failure + HTB unconfigured
    still writes snapshot exit `0`.
- Create `tests/main/activity-grid.test.ts`:
  `[REQ-HEAT-002]` exactly 52 columns; Spec fixture
  `windowEnd` `2026-12-21` → `endWeekSunday`
  `2026-12-20`, `startWeekSunday` `2025-12-28`; padding
  days `2026-12-22` through `2026-12-26` are level `0`,
  not activity-eligible, and not keyboard-focusable in
  the rendered model/DOM helpers under test.
- Create `tests/main/activity-intensity.test.ts`:
  `[REQ-HEAT-002]` / `[REQ-HEAT-009]` counts
  `0,1,2,3,4,6,7` → levels `0,1,2,2,3,3,4`.
- Create `tests/main/activity-blog.test.ts`:
  `[REQ-HEAT-004]` three published + one draft same day
  ⇒ `3`; series index ignored; chapters count; zero
  publishes ⇒ empty map / metrics `0`.
- Create `tests/main/activity-merge.test.ts`:
  `[REQ-HEAT-006]` LeetCode `2` + Blog `1` + HTB
  unavailable ⇒ combined `3` + breakdown without HTB
  block.
- Create `tests/main/activity-metrics.test.ts`:
  `[REQ-HEAT-007]` Blog three-day streak ending
  `windowEnd` ⇒ `3`; inactive end ⇒ `0`; LeetCode uses
  snapshot streak `12` not recomputed when available.
- Create `tests/main/activity-degrade.test.ts`:
  `[REQ-HEAT-010]` only Blog ⇒ Cumulative equals Blog;
  external unavailable flags do not throw. Pass Spec-empty
  fixture snapshot/config via injected paths or helper
  args (`tests/fixtures/main-activity-empty/…`). Do not
  read committed production `activity-snapshot.json` /
  `activity-config.json` for these expectations (I6 may
  later commit live data).
- Create `tests/main/activity-section.test.ts`:
  `[REQ-HEAT-001]` default view All; option order;
  model embeds four views. Use injected empty or filled
  fixtures; do not depend on committed production files.
- Create `tests/main/activity-build-network.test.ts`
  tagged `[REQ-HEAT-003]` / `[REQ-HEAT-005]`: import
  Activity build helpers (`activity-model`,
  `activity-blog`, `activity-snapshot`,
  `activity-config`) with injected fixture paths and
  assert they perform zero `fetch` / hostname calls to
  `leetcode.com` or `hackthebox.com` (mock global `fetch`
  and expect not to have been called). This covers Spec
  “No build network”.
- Filled streak/merge Vitest cases
  (`activity-merge` / `activity-metrics` / grid) likewise
  inject `tests/fixtures/main-activity/` inputs rather
  than the committed production snapshot.
- Edit / extend `tests/styles/design-values.test.ts` (or
  rely on stylelint + Activity CSS scan) so
  `[REQ-HEAT-009]` stays covered for no hard-coded
  heatmap colors in Activity styles.
- Add `tests/fixtures/main-activity/` sources:
  - `activity-snapshot.json` with `windowEnd`
    `2026-12-21`, `leetcode.available` true, `streak`
    `12`, day counts that combine with Blog to `3` on a
    chosen eligible day, `htb.available` false.
  - `activity-config.json` with a non-empty
    `leetcodeUsername` (fixture-only; independent of
    whatever username is in committed site config).
  - `blog-content/` with published posts/notes/chapters
    that produce the Blog side of combined `3` (and
    drafts that must not count).
- Add filled empty-fixture sources under
  `tests/fixtures/main-activity-empty/` (Spec-empty
  snapshot + empty config).
- Add `apps/main/astro.activity-fixture.config.mjs` and
  `apps/main/astro.activity-empty-fixture.config.mjs`
  that spread production `apps/main/astro.config.mjs`
  then set the locked `outDir` / `cacheDir` values (do
  not share the production `.astro` cache; must not write
  the default `apps/main/dist`).
- Add `apps/main` `build:activity-fixture` /
  `build:activity-empty-fixture` and root wrappers
  exactly as locked under Plan-named scripts.
- Edit `.gitignore` for both fixture dist directories.
- Edit `automation/fixtures.ts`:
  - `mainActivity`: root
    `tests/fixtures/main-activity-dist`, port `4819`,
    origin `https://abindran.com`.
  - `mainActivityEmpty`: root
    `tests/fixtures/main-activity-empty-dist`, port
    `4820`, origin `https://abindran.com`.
- Edit `.github/workflows/ci.yml`:
  - `e2e` / `seo`: after blog fixture builds, run
    `pnpm activity:build-fixture` and
    `pnpm activity:build-empty-fixture`, then the
    Playwright command. Do not replace production
    `apps/main/dist`.
- Edit root `package.json` `seo:check` to:
  `pnpm build && pnpm --filter @abindran/blog build:fixture && pnpm activity:build-fixture && pnpm activity:build-empty-fixture && pnpm seo:test`.
- Edit `tests/config/playwright-config.test.ts`
  `[REQ-HAR-006]` webServer assertion for ports `4819`
  and `4820` plus both `siteUrl` values. Retitle away
  from “4810 to 4813”. Do not weaken 4810–4814 / 8788.
  Do not use `4815`–`4818`. Update `seo:check` pin to
  the exact five-command string above.
- Edit `tests/ci/workflow.test.ts` `JOB_COMMANDS` so
  `e2e` and `seo` include both
  `pnpm activity:build-fixture` and
  `pnpm activity:build-empty-fixture` before the
  Playwright command. Keep `[REQ-HAR-008]` tags.
- Create `automation/main/activity.spec.ts`:
  - `siteUrl("main")`: Activity present; order vs Latest
    / Connect; four switcher options; Blog switch
    without full navigation; no client requests to
    `leetcode.com` / `hackthebox.com`. Do **not** assert
    LeetCode/HTB unavailable copy here (snapshot may be
    live after I6 merges).
  - `siteUrl("mainActivityEmpty")` + `@REQ-HEAT-010`:
    LeetCode/HTB unavailable/empty copy; Blog +
    Cumulative-from-Blog still render; Hero/Projects/
    Latest/Connect remain usable.
  - `siteUrl("mainActivity")` only for Spec fixture
    numbers:
    - `@REQ-HEAT-002` 52 columns; padding
      `2026-12-22`–`2026-12-26` level `0` and not
      keyboard-focusable.
    - `@REQ-HEAT-006` All combined count `3` +
      breakdown.
    - `@REQ-HEAT-007` LeetCode streak `12` after view
      switch; Blog streak/active from fixture content.
  - `@REQ-HEAT-008` on `mainActivity` or
    `mainActivityEmpty`: visible focus, keyboard
    name/tooltip with date + count, pointer hover same
    detail, switcher touch minimum.
  - Light and dark (`@REQ-HEAT-009`) on a fixture
    origin: empty cell `background-color` matches
    heatmap custom properties. Do not edit
    `automation/main/theme.spec.ts` for heatmap.
- Edit `automation/main/home.spec.ts` section order
  assertions to include Activity between Latest and
  Connect on `siteUrl("main")` (`@REQ-HEAT-001` / keep
  existing MAIN tags).

Verify:

| Command | Expected |
| --- | --- |
| `pnpm test:coverage` | Exit `0` at or above the shipped coverage floor |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| `pnpm lint:styles`, `pnpm lint:design-values`, `pnpm tokens:check`, `pnpm design:lint`, `pnpm design:drift` | Exit `0` |
| `pnpm build` | Exit `0` (production empty snapshot) |
| `pnpm activity:build-fixture` | Exit `0`; filled fixture dist present |
| `pnpm activity:build-empty-fixture` | Exit `0`; empty fixture dist present |
| `pnpm build`, `pnpm --filter @abindran/blog build:fixture`, `pnpm --filter @abindran/blog build:phase-b`, `pnpm activity:build-fixture`, `pnpm activity:build-empty-fixture`, then `pnpm e2e` | Exit `0` |
| `pnpm seo:check` | Exit `0` (includes both activity fixture builds once T1 updates the script) |
| `pnpm traceability` | Exit `0`. Each `REQ-HEAT-001`…`010` has ≥ 1 tagged test |
| `git diff -- SDD/design` | Empty |

Requirements: `REQ-HEAT-001` … `REQ-HEAT-010`.

Risk and rollback:

- From Implement start until T1 lands,
  `pnpm traceability` is non-zero. Expected. Do not push
  until this verify table is green.
- Playwright must not require live LeetCode/HTB; use
  `mainActivity` / `mainActivityEmpty` fixture dists.
  Vitest degrade/unavailable cases must inject empty
  fixtures, never the committed production snapshot.
- IF `pnpm seo:check` reports `SEO_ASSET_BUDGET` on `/`,
  stop and shrink Activity markup/JSON; do not raise the
  30 KiB homepage HTML cap.
- Optional: retitle or extend `tests/main/home.test.ts`
  “four sections” copy when Activity is inserted; do not
  revise Delivered `003` prose before D1.
- Rollback: revert the T1 commit.

### D1. Deliver-stage SDD alignment

Goal: after the feature code is verified and merged,
revise shipped homepage composition and move 007
artifacts to `SDD/specs/`. Do not run this step before
I1–T1 are green and the feature pull request has landed.

Files:

- Edit `SDD/specs/003-main-site/spec.md` so
  `REQ-MAIN-001` lists five homepage sections with
  Activity after Latest posts and before Connect. Keep
  the ID. Do not recycle it.
- Move `spec.md`, `plan.md`, `tasks.md`, and `status.md`
  from `SDD/prd/007-activity-heatmap/` to
  `SDD/specs/007-activity-heatmap/`. Set Spec frontmatter
  to `status: Delivered`. Update `status.md` phase to
  Deliver and feature `status` to `Delivered`.
- Do not edit `SDD/prd/007-activity-heatmap/prd.md` after
  it is `Delivered`.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm traceability`, `pnpm format:check`, `pnpm design:lint`, `pnpm tokens:check`, `pnpm design:drift`, `pnpm lint` | Exit `0` |
| Search Delivered `003` homepage composition for four-only section lists that omit Activity | No match. Activity is present in order |

Requirements: `REQ-HEAT-001` (Deliver alignment) and
shipped `REQ-MAIN-001` prose revision only.

Risk and rollback:

- Editing Delivered 003 before code ships was forbidden
  by the Spec. This step is Gate 12 only.
- Rollback: revert the D1 commit.

### After Gate 9

- Gate 10. Fresh-context code review, per
  [review](../../_shared/skills/review/SKILL.md). Findings
  go in [status](status.md). The author does not review.
- Gate 11. With verdict Pass, open the feature pull
  request per [git](../../_shared/skills/git/SKILL.md).
  `CI / ci-pass` has to be green. The agent does not merge.
- Gate 12. Run D1. IF the owner merges before that move,
  follow "Merge before cleanup" in
  [git](../../_shared/skills/git/SKILL.md).

## Owner-only

The agent lists these and does not work around them.

- Approve this plan at Gate 6 (after fresh-context Plan
  review Pass). This docs PR leaves Gate 6 sign-off
  pending owner review.
- Owner review and squash-merge of the docs plan PR and
  later the feature PR. The agent does not merge.
- Supplying public `leetcodeUsername` in
  `apps/main/src/data/activity-config.json` before Gate 7
  Feature (or during Feature once provided).
- Deciding whether HTB is enabled; when enabled, supplying
  `htbUserId` in that config, repository secret
  `HTB_APP_TOKEN`, and confirming the HTB profile is
  public.
- Creating and storing repository secret
  `ACTIVITY_SNAPSHOT_TOKEN` (fine-grained PAT or
  equivalent that can push
  `docs__activity_heatmap_snapshot` and open/update the
  docs PR so `on.pull_request` CI runs). Default
  `GITHUB_TOKEN` is not sufficient for that trigger.
- Squash-merging the scheduled
  `[DOCS] Refresh activity heatmap snapshot` pull
  request (or enabling auto-merge on it) so the committed
  snapshot lands on `main` after `CI / ci-pass`.
- Shipping a later bump-worthy change (or otherwise
  creating a non-`none` release) when the live site
  should embed a newly merged snapshot. A docs-only
  release dispatch creates no tag and deploys nothing.
- Production deploy via the release workflow only.
- Repository settings already required by feature 001:
  squash-only merge, and `CI / ci-pass` as a required
  check.

## Traceability summary

| REQ | Wave step | Gate 9 tests | Projects |
| --- | --- | --- | --- |
| `REQ-HEAT-001` | I5, D1 | T1 (`tests/main/activity-section.test.ts`, `automation/main/activity.spec.ts`, `automation/main/home.spec.ts`) | Vitest, Playwright |
| `REQ-HEAT-002` | I2, I5 | T1 (`tests/main/activity-grid.test.ts`, `tests/main/activity-intensity.test.ts`, `automation/main/activity.spec.ts`) | Vitest, Playwright |
| `REQ-HEAT-003` | I1, I4, I5, I6 | T1 (`tests/activity/snapshot.test.ts`, `tests/main/activity-build-network.test.ts`) | Vitest |
| `REQ-HEAT-004` | I3, I5 | T1 (`tests/main/activity-blog.test.ts`) | Vitest |
| `REQ-HEAT-005` | I1, I4, I5, I6 | T1 (`tests/activity/snapshot.test.ts`, `tests/main/activity-build-network.test.ts`) | Vitest |
| `REQ-HEAT-006` | I2, I3, I5 | T1 (`tests/main/activity-merge.test.ts`, fixture-backed `automation/main/activity.spec.ts`) | Vitest, Playwright |
| `REQ-HEAT-007` | I2, I3, I5 | T1 (`tests/main/activity-metrics.test.ts`, fixture-backed `automation/main/activity.spec.ts`) | Vitest, Playwright |
| `REQ-HEAT-008` | I5 | T1 (`automation/main/activity.spec.ts` focus + hover + touch) | Playwright |
| `REQ-HEAT-009` | I2, I5 | T1 (`tests/main/activity-intensity.test.ts`, design-values/stylelint, `automation/main/activity.spec.ts` light/dark) | Vitest, Playwright, stylelint |
| `REQ-HEAT-010` | I1, I3, I4, I5 | T1 (`tests/main/activity-degrade.test.ts`, `tests/activity/snapshot.test.ts`, `automation/main/activity.spec.ts`) | Vitest, Playwright |

`pnpm traceability` is the check that every active ID has
a test and that every test names an active ID. Producer
and pure helpers are Vitest-first; Playwright covers
homepage chrome, a11y, degrade, and theme token checks.

## Edge cases (locked by Spec; Implement must cover)

- Whitespace-only `leetcodeUsername` / `htbUserId` →
  unconfigured.
- HTB id set without `HTB_APP_TOKEN` (or reverse) → HTB
  unconfigured; no outbound HTB call.
- Empty committed snapshot + empty config → Blog-only
  Cumulative; LeetCode/HTB unavailable; homepage intact.
- LeetCode `matchedUser` null / private / thrown fetch →
  `available: false`; snapshot still written.
- HTB non-OK / thrown fetch → `available: false`; no
  token in stderr/file.
- HTB configured and fetch+parse succeeds with zero
  mapped activities → `htb.available` true, `days` `{}`,
  `limitedHistory` false (empty history, not truncated).
- Padding days after `windowEnd` → level `0`, excluded
  from metrics, not focusable.
- Intensity boundaries `1`, `2`, `3`, `4`, `6`, `7`.
- Computed streak `0` when `windowEnd` inactive.
- LeetCode view streak uses snapshot value when
  available, never a recomputed substitute.
- Client request listener sees zero calls to
  `leetcode.com` / `hackthebox.com`.
- Dark and light cell fills resolve to owner heatmap
  custom properties only.

## Open questions

None. Gate 4 closed the Spec defaults. This plan follows
the approved snapshot ingestion path, committed config,
grid-first 52-week geometry, intensity thresholds,
heatmap tokens already in design source, HTB
`limitedHistory` rule, daily `0 6 * * *` producer cron
plus `workflow_dispatch`, and Gate 12 timing for
`REQ-MAIN-001` revision.

## Risks

- Setting `Current phase: Implement` activates
  `REQ-HEAT-*` for traceability before T1. That red check
  is expected until T1. The Spec stays under `SDD/prd/`
  until Gate 12.
- Committed-snapshot freshness depends on
  `ACTIVITY_SNAPSHOT_TOKEN` plus owner merge of the
  scheduled docs PR. Live-site embed waits for a later
  bump-worthy release; docs-only dispatch deploys
  nothing.
- Fixture Playwright needs both activity fixture builds
  before every Playwright entry that starts `SITES`.
  Unavailable-copy e2e stays on `mainActivityEmpty`, not
  on production `main`, so I6 live snapshots cannot break
  `CI / ci-pass`.
- Vanilla client switcher must keep SSR/default All
  usable with JS disabled enough for static content, and
  must never fetch upstream hosts.
- Empty config/snapshot path is the default until the
  owner supplies LeetCode (and optional HTB); tests and
  UI must treat that as success, not a hard failure.
- Delivered 003 section-list edits stay deferred to D1 so
  SDD does not claim five homepage sections before code
  ships.

`status` values and transitions: [workflow](../../_shared/workflow.md).
