---
status: Delivered
---

# Status

File: `SDD/specs/007-activity-heatmap/status.md`.

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: Deliver

The [PRD](../../prd/007-activity-heatmap/prd.md)
is `Delivered`. The [spec](spec.md) is `Delivered` in
`SDD/specs/007-activity-heatmap/`. The [plan](plan.md) is
`Approved` after the owner's Gate 6 approval. Gate 7 split
the plan into [tasks](tasks.md). Gate 8 (plan I1–I6) and
Gate 9 (plan T1) are done. Gate 10 fresh-context code
review passed on the third pass (0 Blockers, 0 Should-fix,
3 Nits). Gate 11 feature PR #38
`[FEATURE] Add activity heatmap to homepage (007)`
passed all 7 CI checks and squash-merged onto `main` at
`1ecd27f8f1a23407501e2f7f01b930cbe81ecc70c1afad64bcb9eed1a957f01f`.
Gate 12 Deliver moved the spec, plan, tasks, and this
status file here from `SDD/prd/007-activity-heatmap/` and
revised shipped `003-main-site` homepage composition so
`REQ-MAIN-001` lists five sections with Activity after
Latest posts and before Connect (plan D1). The PRD stays
under `SDD/prd/` and is not edited after Deliver. Follow
[Review](#review).

### Gate 8–9 notes

- `pnpm activity:snapshot` was verified against
  `abindranr` with HTB unconfigured, written to a scratch
  path. It produced `leetcode.available` true, `streak`
  1, `totalActiveDays` 1, and `days`
  `{"2026-05-20": 2}`. The committed
  `apps/main/src/data/activity-snapshot.json` stays at
  the Spec empty schema per [plan](plan.md) until the I6
  snapshot refresh workflow runs.
- The upstream default LeetCode calendar covers only the
  current UTC year, so the producer also requests each
  earlier UTC year in the window that is in
  `activeYears`, and merges those maps.
- Homepage HTML is 17,758 bytes, under the 30 KiB
  `SEO_ASSET_BUDGET` cap. Day-cell accessible names,
  titles, and `tabindex` are applied by the client
  script from the embedded payload to keep the HTML
  small.
- `pnpm test:coverage` fails one `[REQ-HAR-001]`
  workspace test when started as `pnpm -s test:coverage`,
  because the silent reporter reaches the nested
  `pnpm install`. That also fails on the base commit.
  The CI form `pnpm test:coverage` passes.

### Owner inputs at Gate 6

- `leetcodeUsername` is `abindranr`, from the owner's
  LeetCode profile URL.
- The owner asked to include HTB. `htbUserId` stays `""`
  for now. The shared HTB profile URL carries a UUID, not
  the numeric `user_id` that
  `api/v4/profile/activity/{user_id}` needs, and repository
  secret `HTB_APP_TOKEN` is not configured yet. HTB fetch,
  parse, `limitedHistory`, and degrade are fully
  implemented and switch on once the owner supplies both.

## Approvals

| Date | Gate | Owner's words |
| --- | --- | --- |
| 2026-12-21 | Gate 2 | Explicitly approved Gate 2 with ALL 8 recommended defaults from the PRD, and approved proceeding through Spec and Plan (we will pause after Plan for owner review + LeetCode username / optional HTB config before Gate 7 Feature). |
| 2026-12-21 | Gate 4 | Explicitly approved Gate 2 with ALL 8 recommended defaults from the PRD, and approved proceeding through Spec and Plan (we will pause after Plan for owner review + LeetCode username / optional HTB config before Gate 7 Feature). |
| 2026-12-22 | Gate 6 | include HTB. http://leetcode.com/u/abindranr/ https://profile.hackthebox.com/profile/019ed44e-fdce-72cf-a9be-9f2cc840141e?utm_medium=copy_url |

## Review

### PRD

Verdict: Pass. The Gate 2 fresh-context PRD review of
`SDD/prd/007-activity-heatmap/prd.md` found Changes needed
on the first pass (1 Blocker, 3 Should-Fix, 2 Nits). Those
findings were fixed. A second independent fresh-context
re-review found 0 Blockers, 0 Should-Fix, and 0 Nits.
Verdict: Pass. The author did not review this PRD.
Follow [review](../../_shared/skills/review/SKILL.md).

- PRD. Gate 2 fresh-context review (first pass). Verdict:
  Changes needed. 1 Blocker, 3 Should-Fix, 2 Nits.
- PRD. Gate 2 fresh-context review (recheck after fixes).
  Verdict: Pass. 0 Blockers, 0 Should-Fix, 0 Nits.

### Spec

Verdict: Pass. The Gate 4 fresh-context Spec review of
`SDD/prd/007-activity-heatmap/spec.md` found Changes needed
on the first pass (1 Blocker, 3 Should-Fix, 1 Nit). Those
findings were fixed. A second independent fresh-context
re-review found Changes needed (1 Blocker, 1 Should-Fix,
1 Nit) from grid/window geometry and WCAG-vs-owner-hex
tension. Those findings were fixed. A third independent
fresh-context recheck found 0 Blockers, 0 Should-Fix, and
0 Nits. Verdict: Pass. The author did not review this Spec.
Follow [review](../../_shared/skills/review/SKILL.md).

- Spec. Gate 4 fresh-context review (first pass). Verdict:
  Changes needed. 1 Blocker, 3 Should-Fix, 1 Nit.
- Spec. Gate 4 fresh-context review (second pass). Verdict:
  Changes needed. 1 Blocker, 1 Should-Fix, 1 Nit.
- Spec. Gate 4 fresh-context review (recheck after fixes).
  Verdict: Pass. 0 Blockers, 0 Should-Fix, 0 Nits.

### Plan

Verdict: Pass. The Gate 6 fresh-context Plan review of
`SDD/prd/007-activity-heatmap/plan.md` found Changes needed
across multiple independent passes (Blockers and
Should-Fix on workflow git rules, fixture Playwright
serve/CI path, snapshot PR CI token, production-degrade vs
live snapshot, Vitest fixture isolation, and related
items). Those findings were fixed. A final independent
fresh-context recheck found 0 Blockers, 0 Should-Fix, and
0 Nits. Verdict: Pass. The author did not review this Plan.
Follow [review](../../_shared/skills/review/SKILL.md).
Owner Gate 6 sign-off recorded on 2026-12-22.

- Plan. Gate 6 fresh-context review (first pass). Verdict:
  Changes needed. 1 Blocker, 7 Should-Fix, 3 Nits.
- Plan. Gate 6 fresh-context review (subsequent passes).
  Verdict: Changes needed. Findings fixed iteratively
  (workflow must not push `main`; fixture build/serve/CI
  path; `ACTIVITY_SNAPSHOT_TOKEN`; SEO budget; ports;
  Vitest/Playwright empty-fixture isolation; docs bump /
  live embed).
- Plan. Gate 6 fresh-context review (final recheck).
  Verdict: Pass. 0 Blockers, 0 Should-Fix, 0 Nits.

### Code

Verdict: Pass. The Gate 10 fresh-context code review of
`feature__007_activity_heatmap` found 0 Blockers, 2
Should-fix, and 6 Nits on the first pass, and 0 Blockers,
1 Should-fix, and 6 Nits on the second pass. All
Should-fix items were resolved or dispositioned. A third
independent fresh-context recheck found 0 Blockers, 0
Should-fix, and 3 Nits. Verdict: Pass. The author did not
review this code.
Follow [review](../../_shared/skills/review/SKILL.md).

- Code. Gate 10 fresh-context review (first pass).
  Verdict: Changes needed. 0 Blockers, 2 Should-fix, 6
  Nits.
- Code. Gate 10 fresh-context review (second pass).
  Verdict: Changes needed. 0 Blockers, 1 Should-fix, 6
  Nits.
- Code. Gate 10 fresh-context review (third pass).
  Verdict: Pass. 0 Blockers, 0 Should-fix, 3 Nits.

### Findings, Gate 10 code review

Recorded against each pass's branch before that pass's
review fixes. Line numbers refer to that branch.

| # | Severity | `file:line` | Finding | Disposition |
| --- | --- | --- | --- | --- |
| P1 Should-fix 1 | Should-fix | `apps/main/src/data/activity-snapshot.json:1`, `status.md:57`, `plan.md:223`, `plan.md:511` | Committed snapshot carried live LeetCode data, against the plan's empty-first Feature PR rule, with an unsupported owner-direction claim | Fixed. Restored the Spec empty snapshot per approved `plan.md`; removed the owner-direction claim in `status.md` |
| P1 Should-fix 2 | Should-fix | `apps/main/src/components/Activity.astro:39`, `scripts/activity/snapshot.ts:248-249` | LeetCode `Streak (days)` and `Active days` use upstream values whose meaning differs from the other views | Accepted as-is per approved `REQ-HEAT-007`. Code matches the Spec verbatim. Flagged in the PR description for an owner decision on LeetCode labels or semantics in a follow-up |
| P1 Nit 1 | Nit | `apps/main/src/components/Activity.astro:57-58` | Without JavaScript, day cells have no accessible name or focus | Accepted. Client script applies names, titles, and `tabindex` to stay under the 30 KiB HTML budget; Playwright covers the DOM |
| P1 Nit 2 | Nit | `apps/main/src/lib/activity-model.ts` (`focusable`, `detail`, `counts`) | `ViewModel.counts`, `ModelCell.focusable`, and `ModelCell.detail` are unused in production | Accepted. Kept as the tested Spec view model |
| P1 Nit 3 | Nit | `apps/main/src/components/Activity.astro:62`, `apps/main/src/scripts/activity-heatmap.ts` | `aria-live` detail line repeats the focused cell's name | Noted. Not changed in this pull request; candidate follow-up |
| P1 Nit 4 | Nit | `.github/workflows/activity-snapshot.yml:57` | `generatedAt` changes every run, so the change check is always true | Accepted. The Spec freshness marker is `generatedAt`; a daily refresh PR update is expected |
| P1 Nit 5 | Nit | `apps/main/src/lib/activity-merge.ts:212` | Unavailable LeetCode returned non-zero `activeDays` | Fixed. Returns `activeDays` 0 when `leetcode.available` is false, with a unit test |
| P1 Nit 6 | Nit | `scripts/activity/snapshot.ts:244` | Year merge uses `Object.assign` and overwrites instead of summing | Accepted. Overlapping year responses carry the same counts for the same timestamp |
| P2 Should-fix 1 | Should-fix | `SDD/prd/007-activity-heatmap/tasks.md:28-31` | T4 still said the real LeetCode snapshot was committed per an owner Gate 6 instruction | Fixed. T4 states the producer was verified against a scratch output path for `abindranr` and the empty fixture, and the committed snapshot stays at the Spec empty schema per `plan.md` |
| P2 Nit 1 | Nit | `tests/main/activity-metrics.test.ts:61` | Unavailable-LeetCode test tagged `[REQ-HEAT-005]` (HTB) | Fixed. Tagged `[REQ-HEAT-007]` `[REQ-HEAT-010]` |
| P2 Nit 2 | Nit | `apps/main/src/lib/activity-merge.ts:205-211`, `spec.md:438`, `spec.md:492` | Spec disagrees with itself on LeetCode active days when unavailable; code follows `spec.md:492` | Open. Owner decision pending; flagged in the PR description. No visible effect because the producer writes empty `days` when unavailable |
| P2 Nit 3 | Nit | `apps/main/src/lib/activity-model.ts`, `apps/main/src/components/Activity.astro:57-59` | Model `focusable` and `detail` are not rendered; no-JS cells lack focus and names | Accepted. Same as P1 Nits 1 and 2 |
| P2 Nit 4 | Nit | `.github/workflows/activity-snapshot.yml:54-61` | Change detection always true because `generatedAt` changes | Accepted. Same as P1 Nit 4 |
| P2 Nit 5 | Nit | `scripts/activity/snapshot.ts:187`, `:338` | LeetCode and HTB requests had no timeout | Fixed. Both pass `signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)` (15 s); a timeout degrades that source; unit test added |
| P2 Nit 6 | Nit | `SDD/prd/007-activity-heatmap/status.md:144` | First-pass Nits were lumped into one row without `file:line` | Fixed. This table lists each pass 1 and pass 2 finding with `file:line` and disposition |
| P3 Nit 1 | Nit | `SDD/prd/007-activity-heatmap/status.md:163-171` | Stale line numbers and script path in pass 1–2 rows | Fixed in this table |
| P3 Nit 2 | Nit | `apps/main/src/styles/activity.css:134-137`, `:215-217` | Outer edge of 2 px focus outline on columns 0 and 51 clipped by `overflow-x: auto` | Accepted for this pull request; focus remains visible on 3 sides; candidate polish follow-up |
| P3 Nit 3 | Nit | `apps/main/src/lib/activity-merge.ts:205-211`, `spec.md:438`, `spec.md:492` | Spec self-contradiction on unavailable LeetCode active days (same as P2 Nit 2) | Open. Flagged in PR description for owner decision |

### Findings, Gate 2 PRD review

Recorded against the first-pass draft before the review
fixes. Line numbers refer to that draft.

| # | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| 1 | Blocker | Open Q4 recommended default offered two storage choices for `LEETCODE_USERNAME`, so “accept defaults” could not uniquely lock storage | Fixed. Default is committed non-secret `apps/main` activity config; not profile; not a secret |
| 2 | Should-Fix | Heatmap “token group” conflicted with design source fixed top-level keys | Fixed. Intensity values are `color` / `colors` leaves; no new top-level group |
| 3 | Should-Fix | Snapshot default did not freeze that the static `apps/main` Astro build MUST NOT call LeetCode/HTB | Fixed. Build embeds snapshot + first-party blog dates; only the snapshot producer fetches upstream |
| 4 | Should-Fix | HTB path elided the host while LeetCode named an absolute URL | Fixed. Absolute `https://www.hackthebox.com/api/v4/profile/activity/{user_id}` |
| 5 | Nit | Homepage order shall softened while Open Q2 covered the same decision | Fixed. REQ points at Open Q2; Spec hardens after Gate 2 |
| 6 | Nit | Validation listed Gate 2 review as `not applicable` while Review said pending | Fixed. This status records the Pass verdict and local checks |

### Findings, Gate 4 Spec review

Recorded against Spec drafts before the review fixes. Line
numbers refer to those drafts.

| # | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| 1 | Blocker | `limitedHistory` true-on-older-than-window contradicted Open Q7 short/truncated feed | Fixed. Non-empty feed with oldest day after `startWeekSunday` ⇒ true; empty ⇒ false |
| 2 | Should-Fix | `REQ-HEAT-009` dropped PRD WCAG contrast wording | Superseded by finding 7; interim restore then reframed |
| 3 | Should-Fix | Snapshot freshness cadence not locked | Fixed. At-least-daily scheduled producer + `workflow_dispatch`; `generatedAt` freshness marker |
| 4 | Should-Fix | “52 week columns” over a 364-day window ending on arbitrary `windowEnd` was not uniquely testable | Fixed then superseded by finding 6 grid-first calendar |
| 5 | Nit | Visible `All` vs “All (Cumulative)” label inconsistency | Fixed. Visible `All`; accessible name `All (Cumulative)` |
| 6 | Blocker | Sunday-aligned 52 columns plus separate `[windowEnd-363, windowEnd]` left holes when `windowEnd` is not Saturday | Fixed. Grid-first: eligible `startWeekSunday..windowEnd`; padding `d > windowEnd`; no holes |
| 7 | Should-Fix | Absolute fill-vs-surface WCAG vs locked GitHub-style owner hexes was unsatisfiable | Fixed. Owner hexes as supplied; non-color channel via tooltip (`REQ-HEAT-008` / WCAG 1.4.1) |
| 8 | Nit | `limitedHistory` schema blurb omitted empty-feed ⇒ false carve-out | Fixed. Schema blurb matches normative rule |

### Findings, Gate 6 Plan review

Recorded against Plan drafts before the review fixes. Line
numbers refer to those drafts.

| # | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| 1 | Blocker | I6 preferred push to `main` / `chore__` fallback; git skill forbids direct `main` and requires `docs__` for `[DOCS]` | Fixed. `docs__activity_heatmap_snapshot` + `[DOCS]` PR; never push `main` |
| 2 | Should-Fix | Status/phase still Spec; plan Draft; no Gate 6 validation rows | Fixed in this status / plan `Ready` |
| 3 | Should-Fix | Empty snapshot `generatedAt` used `T00:00:00.000Z` vs Spec `T12:00:00.000Z` | Fixed |
| 4 | Should-Fix | I5/traceability omitted `REQ-HEAT-003`/`004`/`005` | Fixed |
| 5 | Should-Fix | T1 omitted Spec padding non-focusable fixture days | Fixed |
| 6 | Should-Fix | T1 omitted visible focus + pointer hover for `REQ-HEAT-008` | Fixed |
| 7 | Should-Fix | Fixture Playwright path / CI / `seo` / harness pins incomplete | Fixed. `mainActivity` `4819`, `mainActivityEmpty` `4820`, both builds on e2e/seo/`seo:check`, harness tests named |
| 8 | Should-Fix | Snapshot PR via default `GITHUB_TOKEN` would not start CI | Fixed. `ACTIVITY_SNAPSHOT_TOKEN` required |
| 9 | Should-Fix | Production degrade e2e vs I6 live snapshot conflict | Fixed. Unavailable copy on `mainActivityEmpty` only |
| 10 | Should-Fix | Vitest degrade read committed snapshot (breaks after I6) | Fixed. Inject empty/filled fixtures |
| 11 | Should-Fix | I4 CLI verify / empty fixture ordering / docs-only release as live freshness | Fixed. I4 creates empty fixture config; `ACTIVITY_SNAPSHOT_OUT` / `ACTIVITY_CONFIG_PATH`; docs bump `none`; live embed waits for bump-worthy release |
| 12 | Nit | Port / theme / CSS-search / seo pin / OG prepend / home.test copy | Fixed or accepted in later Pass |

## Validation

Each check is one of `local`, `CI`, `unavailable`, or
`not applicable`.

| Check | Record |
| --- | --- |
| PRD draft complete | local |
| Gate 2 review (fresh context) | local |
| Gate 2 owner approval | local |
| Spec draft complete | local |
| Gate 4 review (fresh context) | local |
| Gate 4 owner approval | local |
| Plan draft complete | local |
| Gate 6 review (fresh context) | local |
| Gate 6 owner approval | local |
| Tasks draft complete | local |
| `pnpm traceability` exit 0 (REQ-HEAT-001 … 010 each tagged) | local |
| `pnpm format:check` exit 0 | local |
| `pnpm tokens:check` exit 0 | local |
| `pnpm design:lint` exit 0 | local |
| `pnpm design:drift` exit 0 | local |
| Gate 8 implement (plan I1–I6) | local |
| Gate 9 tests (plan T1) | local |
| Gate 10 review (fresh context, first pass) | local |
| Gate 10 review (fresh context, second pass) | local |
| Gate 10 review (fresh context, third pass) | local |
| Feature PR #38 squash-merge (7 of 7 CI checks passed) | CI |
| Deliver D1 | local |
| `ACTIVITY_SNAPSHOT_OUT=<scratch> pnpm activity:snapshot` (`abindranr`, HTB unconfigured) exit 0 | local |
| `ACTIVITY_CONFIG_PATH=tests/fixtures/main-activity-empty/activity-config.json ACTIVITY_SNAPSHOT_OUT=/tmp/activity-snapshot-verify.json pnpm activity:snapshot` exit 0 | local |
| `pnpm typecheck` exit 0 | local |
| `pnpm lint` exit 0 | local |
| `pnpm lint:styles` exit 0 | local |
| `pnpm lint:design-values` exit 0 | local |
| `pnpm test:coverage` exit 0 (66 files, 360 tests; 97.47% lines, 91.04% branches) | local |
| `pnpm build` exit 0 | local |
| `pnpm --filter @abindran/blog build:fixture` exit 0 | local |
| `pnpm --filter @abindran/blog build:phase-b` exit 0 | local |
| `pnpm activity:build-fixture` exit 0 | local |
| `pnpm activity:build-empty-fixture` exit 0 | local |
| `pnpm e2e` exit 0 (73 passed; one earlier run failed unrelated `cms-main.spec.ts` `[REQ-MAIN-006]` on a 5 s wait and passed on rerun) | local |
| `pnpm seo:test` exit 0 (3 passed) | local |
| `pnpm seo:check` exit 0 (after I5) | local |
| `git diff -- SDD/design` empty | local |
| `pnpm traceability` exit 0 (10 `REQ-HEAT-*` requirements tagged) | local |
| `pnpm format:check` exit 0 | local |
| `pnpm tokens:check` exit 0 | local |
| `pnpm design:lint` exit 0 | local |
| `pnpm design:drift` exit 0 | local |
| `pnpm lint` exit 0 | local |
| `pnpm lint:styles` exit 0 | local |
| `pnpm lint:design-values` exit 0 | local |
| `pnpm typecheck` exit 0 | local |
| `pnpm test:coverage` exit 0 (66 files, 360 tests) | local |
| `pnpm build` exit 0 | local |
| `pnpm activity:build-fixture` exit 0 | local |
| `pnpm activity:build-empty-fixture` exit 0 | local |
| `CI=1 pnpm e2e` exit 0 (73 passed; two earlier local runs without `CI` failed unrelated `cms.spec.ts` `[REQ-CMS-002]` with a 30 s click timeout, and that spec passed alone on rerun) | local |
| `pnpm seo:test` exit 0 (3 passed) | local |
| `pnpm seo:check` exit 0 | local |
