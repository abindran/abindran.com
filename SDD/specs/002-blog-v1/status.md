---
status: Delivered
---

# Status

File: `SDD/specs/002-blog-v1/status.md`.

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: Deliver

The [PRD](../../prd/002-blog-v1/prd.md) is `Delivered`.
The [spec](spec.md) is `Delivered` in
`SDD/specs/002-blog-v1/`. The owner approved the PRD,
spec, and plan at Gates 2, 4, and 6 on 2026-12-18. Wave A
merged as PR #8. Wave B merged as PR #9. Keystatic
Cloudflare Pages production fixes merged as PRs #10 and
#11. The companion-panel scope and style fix merged as
PR #12. Gate 12 Deliver moves the spec, plan, tasks, and
this status file here from `SDD/prd/002-blog-v1/` and
records the `REQ-CMS-002` multi-field / newer-than-saved
restore fix on branch
`bugfix__req_cms_002_draft_restore`. The PRD stays under
`SDD/prd/` and is not edited after Deliver. See
[Review](#review).

## Approvals

| Date | Gate | Owner's words |
| --- | --- | --- |
| 2026-12-18 | PRD | "Defaults, Approved 002 PRD" |
| 2026-12-18 | Spec | "Defaults, Approved 002" |
| 2026-12-18 | Plan | "Merged PR #7" |

The Plan row records the Gate 6 approval.
The Gate 2 approval accepted all five recommended defaults
in the PRD open questions:

1. Phase A, then Phase B, under this PRD.
2. Newsletter double opt-in.
3. Direct API publish for Dev.to, Hashnode, Bluesky, and X
   when secrets are configured, and copy-ready fallback for
   Medium, LinkedIn, and Reddit.
4. Build structurally token-clean first. Visual tokens stay
   owner-supplied.
5. Mocks and fallbacks for Cloudflare D1, Resend, Giscus,
   and cross-posting APIs in dev and CI. Live secrets are
   connected before the production deploy.

The Gate 4 approval accepted all four recommended defaults
in the spec open questions:

1. One-tap publish commits the entry to `main` and does
   not deploy. The live site updates on the next release.
2. `/keystatic/` runs on demand. Reader pages stay static.
3. Each Series is one feed card, with the chapter count
   and the latest update. Chapters are not feed rows.
4. This pass does not install Tailwind. Structural CSS
   only, until the owner supplies visual tokens.

## Review

### PRD

Verdict: Pass. The Gate 2 fresh-context PRD review of the
uncommitted draft in `SDD/prd/002-blog-v1/` on
2026-12-18 found 0 Blockers, 2 Should-fix, and 5 Nits. Both
Should-fix findings are fixed. Follow
[review](../../_shared/skills/review/SKILL.md).

- PRD. Gate 2 fresh-context review of the draft on
  2026-12-18. Verdict: Pass. 0 Blockers, 2 Should-fix
  (fixed), 5 Nits. The owner approved the PRD at Gate 2.

### Spec

Verdict: Pass. The Gate 4 fresh-context spec review of
`SDD/prd/002-blog-v1/spec.md` at commit `f605d9e` on
2026-12-18 found 1 Blocker, 8 Should-fix, and 10 Nits. The
Blocker and the Should-fix findings are fixed. Seven Nits
are fixed with them. Three Nits stay open. The owner
approved the spec at Gate 4. Follow
[review](../../_shared/skills/review/SKILL.md).

- Spec. Gate 4 fresh-context review of commit `f605d9e` on
  2026-12-18. Verdict: Pass. 1 Blocker (fixed), 8
  Should-fix (fixed), 10 Nits (7 fixed, 3 open). The owner
  approved the spec at Gate 4.

### Plan

Verdict: Pass. The Gate 6 fresh-context plan review of
[plan](plan.md) at commit `2d9e057` on 2026-12-18 found
1 Blocker, 10 Should-fix, and 5 Nits. All of them are
fixed in this revision. The owner approved the plan at
Gate 6. The author of the plan did not review it. Follow
[review](../../_shared/skills/review/SKILL.md).

- Plan. Gate 6 fresh-context review of commit `2d9e057`
  on 2026-12-18. Verdict: Pass. 1 Blocker (fixed), 10
  Should-fix (fixed), 5 Nits (fixed). The owner approved
  the plan at Gate 6 with "Merged PR #7".

### Code

Verdict: Pass. Wave A Gate 10 at
`feature__002_blog_v1_wave_a` on 2026-12-18 found 0
Blockers, 3 Should-Fix (fixed), and 2 Nits. Wave B Gate 10
at product HEAD `02a1c5b` on 2026-12-18 found 0 Blockers,
0 Should-Fix, and 4 open Nits (then numbered 8, 10, 17,
18). Finding 16 is Fixed. Post-Pass commits through
`75a8981` addressed findings 17 and 20–22. An independent
fresh-context Gate 10 review of `origin/main...HEAD` at
`75a8981` on 2026-12-18 confirmed finding 21 Fixed
(including Discard via `bumpResultsGeneration` /
`requestGeneration` in `resultStillCurrent`), finding 22
Fixed, no new Blocker or Should-Fix, and open Nits 8, 10,
18, 19, and 23. Authors did not review their own work.
Follow [review](../../_shared/skills/review/SKILL.md).

- Code. Gate 10 fresh-context review of Wave A on
  2026-12-18. Verdict: Pass. 0 Blockers, 3 Should-Fix
  (fixed), 2 Nits (1 fixed with Should-Fix work, 1 open).
  Gate 12 human merge stays with the owner.
- Code. Independent Gate 10 fresh-context review of Wave B
  distribute and sandbox files at commit `9459410` on
  2026-12-18. Verdict: Changes needed. 1 Blocker and 3
  Should-Fix (findings 11-14) fixed in a follow-up commit.
- Code. Independent Gate 10 fresh-context review of Wave B
  at commit `4ee5552` (`origin/main...HEAD`) on
  2026-12-18. Verdict: Changes needed. 1 Blocker and 2
  Nits. Findings 11-15 confirmed Fixed. Finding 16 was
  Open; fixed in `02a1c5b`.
- Code. Independent Gate 10 fresh-context review of Wave B
  at commit `02a1c5b` (`origin/main...HEAD`) on
  2026-12-18. Verdict: Pass. 0 Blockers, 0 Should-Fix,
  4 Nits open (then 8, 10, 17, 18). Finding 16 confirmed
  Fixed. That Pass covered product HEAD before `6a6b467`.
- Code. Independent Gate 10 fresh-context review of the
  post-Pass `cms.js` delta (`02a1c5b..4d0b324`, product
  change in `6a6b467`) on 2026-12-18. Verdict: Changes
  needed. 0 Blockers, 1 Should-Fix (finding 20). Finding
  17 Fixed for same-entry debounce and result restore.
  `REQ-READ-008` and `REQ-XPOST-001`–`003` still hold for
  sandbox lazy-load and distribute contracts. See
  Findings, Gate 10 code review (Wave B).
- Code. Independent Gate 10 fresh-context review of Wave B
  at commit `cdd195b` (`origin/main...HEAD`) on
  2026-12-18. Verdict: Changes needed. 0 Blockers, 2
  Should-Fix (findings 21–22). Finding 20 confirmed Fixed.
  Open Nits 8, 10, 18, 19, and 23. `REQ-READ-008` and
  `REQ-XPOST-001`–`003` still hold for sandbox lazy-load
  and server distribute contracts; CMS result and companion
  scope after Discard or navigation still leak (21–22).
- Code. Independent Gate 10 fresh-context review of Wave B
  at commit `8d2098c` (`origin/main...HEAD`) on
  2026-12-18. Verdict: Changes needed. 0 Blockers, 1
  Should-Fix (finding 21 Open for Discard). Finding 22
  Fixed. Path-change half of finding 21 Fixed via
  `resultStillCurrent`. Open Nits 8, 10, 18, 19, and 23.
  `REQ-READ-008` and `REQ-XPOST-001`–`003` still hold.
- Code. Independent Gate 10 fresh-context review of Wave B
  at commit `75a8981` (`origin/main...HEAD`) on
  2026-12-18. Verdict: Pass. 0 Blockers, 0 Should-Fix.
  Finding 21 Fixed including Discard. Finding 22 Fixed.
  Open Nits 8, 10, 18, 19, and 23. `REQ-READ-008` and
  `REQ-XPOST-001`–`003` still hold.

Checked with no finding: `git diff main -- SDD/design/` is
empty; no `^`/`~` dependency ranges and no Tailwind;
Expressive Code theme overrides use `currentColor` and
`transparent` only; OG generator has no color literal;
D1 views fail closed without `DB`, validate against the
view manifest, apply bot and rate-limit rules, and show
the count only on HTTP 200; newsletter double opt-in
blocks prefetch token consumption, uses honeypot and rate
limits, and does not enumerate emails; Keystatic stays
on demand while reader pages stay static; Vitest coverage
is at or above 90 percent on all four metrics; Playwright
`desktop-chromium` and `iphone-webkit` (`iPhone 15`) and
`seo` pass; `pnpm traceability` covers every active Wave A
requirement with 0 orphans.

Gate 2 nits 3 and 4 hold. `REQ-READ-003`, `REQ-READ-007`,
and `REQ-ANA-002` have failure scenarios. `REQ-SEO-003`
states the lab caps as numbers. The measurement method is
finding 8 below.

### Findings, Gate 2 PRD review

Line numbers refer to `prd.md` as drafted, before the
review fixes.

| # | Severity | Finding | State |
| --- | --- | --- | --- |
| 1 | Should-fix | `REQ-BLOG-002` covered detail pages for Posts and Notes only, so Series chapter pages had no stated content or metadata (`:118-126`) | Fixed. `REQ-BLOG-002` and its scenario now include Series chapters |
| 2 | Should-fix | `REQ-CMS-001` acceptance outcome "meet touch-target usability" could not be checked while the owner has supplied no spacing tokens (`:371-372`) | Fixed. The outcome now checks that every control works by touch and that the layout has no horizontal overflow |
| 3 | Nit | `REQ-READ-003`, `REQ-READ-007`, and `REQ-ANA-002` state IF fallbacks, but their scenarios cover only the normal path (`:183-195`, `:236-250`, `:327-340`) | Specified. Failure scenarios are in the spec on those IDs. The Gate 4 review checks them |
| 4 | Nit | `REQ-SEO-003` names Core Web Vitals and asset budgets without numbers (`:298-305`) | Specified. Numbers are in the spec on `REQ-SEO-003`. The Gate 4 review checks them |
| 5 | Nit | `REQ-ANA-001` and `REQ-NWS-001` name Cloudflare Pages Functions, which is a Gate 3 design choice already in the tech stack (`:317`, `:344`) | Specified. The spec owns the route design |
| 6 | Nit | How a Series appears in the feed, as one Series item or as its chapters, is not stated (`:104-108`) | Specified. One Series card. OQ-3 records the alternative |
| 7 | Nit | `status.md` recorded the review as pending on a Claude Code rate limit | Fixed. This section records the review |

### Findings, Gate 4 spec review

Line numbers refer to `spec.md` at commit `f605d9e`, before
the review fixes.

| # | Severity | Finding | State |
| --- | --- | --- | --- |
| 1 | Blocker | The OG generator invents `#ffffff` and `#000000` while color tokens are empty, against `REQ-DES-001` and Gate 2 default 4 (`:889-893`) | Fixed. The pre-token SVG sets no color attribute, and the generator source has no color literal |
| 2 | Should-fix | Public routes other than the homepage have no `<title>` or meta description, so the duplicate SEO rules have no contract (`:117-124`, `:901-909`) | Fixed. Page metadata table, site-wide duplicate check, and breadcrumb items |
| 3 | Should-fix | Chapter fixtures omit `description`, and `astro build --outDir` does not switch the content root or the profile (`:917-919`, `:1055-1061`) | Fixed. `BLOG_CONTENT_ROOT`, `BLOG_PROFILE`, and chapter descriptions |
| 4 | Should-fix | The view manifest is a gitignored file with no generator, a missing production `DB` uses process memory, and rate-limit buckets are unnamed (`:593-630`) | Fixed. `scripts/blog/view-manifest.ts`, fail-closed production, and the bucket table |
| 5 | Should-fix | A prefetch of the confirm URL consumes the token, and the form's native POST and `fetch` paths are not tied to the trailing-slash URL (`:672-733`) | Fixed. Prefetch does not consume the token. Both paths post to the slashed URL |
| 6 | Should-fix | The Phase B heading move is not an exact block list, and the sandbox has no props, dynamic import, or fixture file (`:86-98`, `:408-417`) | Fixed. Three named blocks move to `phase-b.md`. Sandbox props, dynamic `import()`, and the Phase B fixture are specified |
| 7 | Should-fix | Cross-post bodies are not testable, X is an app bearer and labeled Cross-post, and the CMS preview, draft save, and control types are ambiguous (`:536-549`, `:767-803`, `:833-841`) | Fixed. Dev.to, Hashnode, X user token, and Bluesky bodies. In-CMS preview. IndexedDB failure still writes localStorage. Added controls are native elements |
| 8 | Should-fix | `BreadcrumbList` has no items, and lab LCP, CLS, and INP have no measurement (`:941-980`) | Fixed. Item table, and `PerformanceObserver` fields |
| 9 | Should-fix | `Disallow: /keystatic/` misses the no-slash path, and `.gitignore` plus Playwright ports 4813 and 4814 are not pinned (`:805-807`, `:1001-1009`) | Fixed. `Disallow: /keystatic` and `Disallow: /api`. Gitignore paths. Ports 4813 and 4814, and the `REQ-HAR-006` test update |
| 10 | Nit | A Series card's sort key uses "the series sort key" before defining it (`:310-314`) | Fixed. Own key, then the max with published chapters |
| 11 | Nit | `REQ-BLOG-002` acceptance covers the fixture post only (`:1109-1114`) | Fixed. Note, chapter, and updated date |
| 12 | Nit | `REQ-BLOG-004` Then does not mention `WebSite` (`:1146-1148`) | Fixed |
| 13 | Nit | The `linux` tag count is not a number (`:1211-1213`) | Fixed. Count `3` |
| 14 | Nit | The header `Search` control and "the homepage search form" disagree (`:357-362`, `:454`) | Fixed. `Search` links to `/search/`. The form is only there |
| 15 | Nit | A `day` matching the regex can be `2026-13-40` (`:251`) | Fixed. Invalid calendar dates fail the build |
| 16 | Nit | Expressive Code, KaTeX, Mermaid, and Pagefind are not in the dependency list (`:737-739`) | Fixed. Named, with exact versions at implementation |
| 17 | Nit | The bot list treats any User-Agent containing `preview` as a bot (`:620`) | Open. Owner awareness. The list is unchanged |
| 18 | Nit | Lab caps of 2500 ms, 0.1, and 200 ms are hard CI failures and can flake (`:951-954`) | Open. Owner decides whether a flake may raise a cap. The spec does not raise them |
| 19 | Nit | Newsletter result pages are listed in the sitemap (`:996-999`) | Open. Working default is to list them |

### Findings, Gate 6 plan review

Line numbers refer to `plan.md` at commit `2d9e057`, before
the review fixes. Paths without a folder are in
`SDD/prd/002-blog-v1/`.

Checked with no finding: all 25 requirement IDs are in the
traceability summary; the four Gate 4 defaults and the five
Gate 2 defaults are the steps the plan implements; the plan
adds no hex color, font family, spacing scale, radius, or
shadow; dependency rows are exact versions; Node is 22 at
or above 22.18.0 and pnpm is 10.34.10; Vitest stays at 90
percent; Playwright stays `desktop-chromium`,
`iphone-webkit` (`iPhone 15`), and `seo`; Wave B starts
from updated `main` after Wave A merges; `SDD/design/` is
not edited. Open questions: none.

| # | Severity | Finding | State |
| --- | --- | --- | --- |
| 1 | Blocker | The INP click hits the theme toggle on every crawled page, including `apps/main`, which has no toggle. A missing sample fails `SEO_CWV_INP`, so `pnpm seo:check` cannot exit 0 (`plan.md:633-641`) | Fixed. LCP and CLS run on every crawled page. The theme click and the fixture-post `Copy` click run only on blog pages. `apps/main` does not emit `SEO_CWV_INP` |
| 2 | Should-fix | Blog sitemap `GET` adds `/search/`, tag paths, and newsletter paths that the static glob already emits, so a `loc` repeats and `SEO_SITEMAP_INVALID` fails (`:437-440`) | Fixed. The `GET` unions the lists. Each `loc` appears once |
| 3 | Should-fix | `Person` and `WebSite` are named only on the main layout, and a second JSON-LD script on entry pages breaks the one-script rule (`:427-434`) | Fixed. `JsonLd.astro` is the only `application/ld+json` script on both homepages and on entry, series, and tag pages |
| 4 | Should-fix | Content glob bases are not tracked, and the fixture bullet does not name the collection subpaths the manifest check requires (`:324-345`) | Fixed. `.gitkeep` bases, fixture subpaths, and the same empty bases under the Phase B root |
| 5 | Should-fix | `assertEntries` names duplicate title and description but not the fixed page-metadata strings (`:331-335`) | Fixed. Uniqueness includes that table |
| 6 | Should-fix | The OG generator step can stop after `home.png`. Other public pages then fail `SEO_OG_IMAGE` (`:577-582`) | Fixed. One PNG per public HTML page, names from the spec table |
| 7 | Should-fix | New SEO report fields are added without updating `tests/seo/rules.test.ts`, so `pnpm test` fails on exact failure lists (`:623-631`) | Fixed. Builders typecheck, and 001 lists stay exact |
| 8 | Should-fix | The view script and React land after A6. A7 and A9 do not re-run `pnpm seo:check`. A8 runs it and does not name the 20 KiB cap (`:745`, `:785`, `:839-849`) | Fixed. A7, A8, and A9 run `pnpm seo:check` and stop on `SEO_ASSET_BUDGET` |
| 9 | Should-fix | The working rule says traceability stays non-zero until A12. A11 tags every Phase A ID, so the check can pass before the Playwright tests exist (`:121-127`) | Fixed. Do not push until the A12 verify table is green |
| 10 | Should-fix | `cms.spec.ts` and `preview.spec.ts` write one scratch entry from two projects while `fullyParallel` is true (`:909-916`, `:1090-1094`) | Fixed. The scratch slug includes the project name. Each requirement is its own tagged test |
| 11 | Should-fix | The prefetch assertion is assigned to A12. A12 is Playwright. The Vitest file is A11 (`:791-793`) | Fixed. `newsletter.test.ts` in A11 asserts it |
| 12 | Nit | `astro.config.mjs` can import `astro:schema` and break `tests/config/astro-config.test.ts` (`:359-362`) | Fixed. The config imports `assertEntries` from `entries.ts` only |
| 13 | Nit | The memory adapter says `DB` is missing. The spec says `locals.runtime.env.DB` (`:715-719`) | Fixed |
| 14 | Nit | `REQ-DES-001` lists B4 as its Gate 9 test. B4 does not write that test (`:1192`) | Fixed. The test is A10. B5 runs it again |
| 15 | Nit | `REQ-SEO-003` omits A4, which limits Pagefind to `/search/` (`:1182`) | Fixed |
| 16 | Nit | Production publish says it does not deploy, and does not name `Committed.` or forbid the release workflow and Wrangler (`:800-802`) | Fixed |

### Findings, Gate 10 code review (Wave A)

Line numbers refer to `feature__002_blog_v1_wave_a` at
commit `4b1c063` before the review fixes.

| # | Severity | Finding | State |
| --- | --- | --- | --- |
| 1 | Should-Fix | Spec names `apps/blog/src/scripts/views.ts` exporting the view-count parser, but the parser lived only inline in `ViewCount.astro` (`ViewCount.astro:10-34`, spec Analytics) | Fixed. Added `apps/blog/src/scripts/views.ts` with `viewCountLabel` and `applyViewCount`. `ViewCount.astro` imports it. `tests/blog/views.test.ts` asserts 200-only labels |
| 2 | Should-Fix | Successful publish did not delete the browser draft; `cms.js` omitted `abindran-cms-draft-index` and treated a localStorage failure as hard failure even when IndexedDB succeeded (`cms.js:111-122`, `:180-198`) | Fixed. `cms.js` maintains the draft index, clears both stores on successful Publish and Discard, and reports `Draft was not saved.` only when both stores reject |
| 3 | Should-Fix | Keystatic image fields had no Alt text field, against the CMS image contract (`keystatic.config.ts:27-31`) | Fixed. Added `imageAlt` with label `Alt text`, max length 200, and description `Add a description of the image.` Preview reads that field |
| 4 | Nit | `@keystatic/core@0.6.10` `fields.image` has no MIME or 2 MiB size validation API for PNG/JPEG/WEBP/GIF (`keystatic.config.ts:27-31`) | Open. Owner awareness. The pinned release cannot express those field errors without a custom control |
| 5 | Nit | Optimistic Publish clears the draft on the same path as `Saved locally.` / `Committed.`, so a later Keystatic validation failure can drop a kept draft (`cms.js` publish) | Open. Same optimism as the success status text. Local e2e covers the successful path |

### Findings, Gate 10 code review (Wave B)

Author pass on `feature__002_blog_v1_wave_b` found 1
Blocker, 5 Should-Fix, and 4 Nits; those items were
addressed in `9459410`. An independent fresh-context
security and correctness review of Wave B at commit
`9459410` on 2026-12-18 found 1 Blocker and 3 Should-Fix
(findings 11-14). A second independent fresh-context Gate
10 review of `origin/main...HEAD` at commit `4ee5552` on
2026-12-18 confirmed findings 11-15 Fixed and recorded
finding 16 as a new Blocker. A third independent
fresh-context Gate 10 review of `origin/main...HEAD` at
commit `02a1c5b` on 2026-12-18 confirmed finding 16 Fixed
and found no new Blocker or Should-Fix for
`REQ-READ-008` or `REQ-XPOST-001`–`003`. Verdict: Pass.
A fourth independent fresh-context Gate 10 review of the
post-Pass delta `02a1c5b..4d0b324` (product change in
`6a6b467` to `apps/blog/public/cms.js` and
`tests/blog/distribute.test.ts`) on 2026-12-18 found
finding 20. Verdict: Changes needed. A fifth independent
fresh-context Gate 10 review of `origin/main...HEAD` at
`cdd195b` on 2026-12-18 confirmed finding 20 Fixed and
found findings 21–22. Verdict: Changes needed. A sixth
independent fresh-context Gate 10 review of
`origin/main...HEAD` at `8d2098c` on 2026-12-18 confirmed
finding 22 Fixed, confirmed path-change gating for
finding 21, and kept finding 21 Open for Discard.
Verdict: Changes needed. A seventh independent
fresh-context Gate 10 review of `origin/main...HEAD` at
`75a8981` on 2026-12-18 confirmed finding 21 Fixed
including Discard, confirmed finding 22 Fixed, and found
no new Blocker or Should-Fix. Verdict: Pass. Follow
[review](../../_shared/skills/review/SKILL.md).

Checked with no finding at `02a1c5b`: `git diff
origin/main -- SDD/design/` is empty; no invented design
tokens and no `^`/`~` dependency ranges
(`@codesandbox/sandpack-react` is exactly `2.20.0`); no
unwanted inline comments in Wave B product sources; Vitest
tests under `tests/` carry `[REQ-...]` and Playwright
tests under `automation/` carry `@REQ-...` for
`REQ-READ-008` and `REQ-XPOST-001`–`003`; CSRF cookie is
`SameSite=Strict` and `Secure` on `https:`; production
`authorizeDistribute` requires a Keystatic-named cookie
and fails closed; fallback `error` strings do not embed
secrets; server rebuilds trailing-slash canonicals and
rejects mismatches; body key allowlist and
markdown/companion length checks run; X and Bluesky
over-limit and publish payloads use `companionCopy`;
Sandpack is dynamic-`import()` only after click or
post-load scroll; Godbolt iframe is created only on
activate; findings 11-14 fixes are present in `cms.js`
and `preview-rows.ts`; CI e2e prebuilds `build:phase-b`
and `sandbox.spec.ts` calls `closeAllConnections()`
(finding 15); `secretsFromLocals` prefers
`locals.runtime.env` then `process.env`, and
`[platform].ts` calls `secretsFromLocals(context.locals)`
(finding 16); Vitest Wave B distribute, preview, and
sandbox suites pass on that head.

Checked on the post-Pass delta at `4d0b324`:
`schedulePreviews` debounces Keystatic-driven
`paintPreview` / `paintPreviews` at 50ms; `distribute`
clears the pending preview timer; `showResult` restores
same-entry results after a repaint; the new Vitest case
pins chapter `canonicalUrl` once; `REQ-READ-008` sandbox
lazy-load is unchanged; `REQ-XPOST-001`–`003` server and
drawer contracts still hold.

Checked at `cdd195b` against `origin/main...HEAD`,
especially `apps/blog/public/cms.js`: Discard calls
`clearPlatformResults` and `paintPreviews`;
`paintPreviews` calls `syncResultsScope`, which clears
when `draftId()` changes; finding 20 is Fixed. `REQ-READ-008`
lazy-load in `sandbox.ts` / `sandbox.spec.ts` still holds.
`REQ-XPOST-001`–`003` server paths in `distribute.ts` and
the seven-platform drawer still hold for a single open
entry. Findings 21–22 remained Open at that head.

Checked at `8d2098c` against `origin/main...HEAD`,
especially `apps/blog/public/cms.js`: `syncResultsScope`
clears `companionField` on draft id change
(`cms.js:195-201`); finding 22 Fixed. `distribute`
captures `requestId` and `showResult` gates on
`resultStillCurrent` (`cms.js:286-295`, `:298`,
`:320-322`); path change makes `draftId()` diverge so
late writes stop. Discard still sets `resultsForId` to
the same `draftId()` (`cms.js:596-604`), so a late
response after Discard still passes `resultStillCurrent`
and repollutes `platformResults`; finding 21 Open at
that head.
No new Blocker or Should-Fix. `REQ-READ-008` lazy-load
and `REQ-XPOST-001`–`003` server and drawer contracts
still hold. Open Nits 8, 10, 18, 19, and 23.

Checked at `75a8981` against `origin/main...HEAD`,
especially `apps/blog/public/cms.js`: Discard and
`syncResultsScope` call `bumpResultsGeneration`
(`cms.js:196-199`, `:206`, `:634`), which increments
`resultsGeneration` and clears `platformResults`.
`distribute` captures `requestGeneration`
(`cms.js:309`); `showResult` and in-flight checks use
`resultStillCurrent` with matching generation
(`cms.js:292-297`, `:301`, `:331-333`). Same-draftId
Discard no longer admits a late write. Finding 21
Fixed. Finding 22 remains Fixed. No new Blocker or
Should-Fix. `REQ-READ-008` lazy-load in `sandbox.ts` /
`sandbox.spec.ts` still holds. `REQ-XPOST-001`–`003`
server paths in `distribute.ts` and the seven-platform
drawer still hold. Open Nits 8, 10, 18, 19, and 23.

| # | Severity | Finding | State |
| --- | --- | --- | --- |
| 1 | Blocker | Live preview drawer lacked over-limit copy UI | Fixed. `cms.js` shows `Over the limit`, disables the API button, and keeps `Copy` enabled |
| 2 | Should-Fix | CSRF cookie omitted `Secure` on HTTPS | Fixed. Sets `Secure` when `location.protocol` is `https:` |
| 3 | Should-Fix | Bluesky counts used code points in the drawer | Fixed. Uses `Intl.Segmenter` graphemes |
| 4 | Should-Fix | Distribute requests sent empty tags | Fixed. `tagsFromForm` collects every `Tag` input |
| 5 | Should-Fix | Chapter canonicals omitted the series segment | Fixed. Prefixed only when the slug has no `/` |
| 6 | Should-Fix | Validation text still described Wave A-only traceability | Fixed in this section |
| 7 | Nit | Dev.to test omitted outbound canonical assertion | Fixed |
| 8 | Nit | Sandbox Playwright covers click only | Open |
| 9 | Nit | Companion defaulted to 40 characters | Fixed. Starts empty |
| 10 | Nit | Hashnode uses `redirect: "follow"` | Open |
| 11 | Should-Fix | `tagsFromForm` reads a scalar `Tags.value`, but Keystatic tags are `fields.array` of `Tag` inputs, so CMS distribute still sends `[]` (`cms.js:141-148`, `keystatic.config.ts:7-10`) | Fixed. Collects every `Tag` labeled input. Confirmed at `4ee5552` (`cms.js:145-157`) |
| 12 | Blocker | `chapterSlug` always prepends `Series` to the slug; with Keystatic `chapters/**` the slug is already `series/leaf`, so the canonical becomes `series/series/leaf` (`cms.js:128-133`) | Fixed. Prefixed only when the slug has no `/`. Confirmed at `4ee5552` (`cms.js:129-137`) |
| 13 | Should-Fix | LinkedIn over-limit in `cms.js` uses companion-only `display` because `api` is false, while `preview-rows.ts` and Distribution count the payload with the appended canonical (`cms.js:207-209`, `preview-rows.ts:65-69`) | Fixed. Companion platforms use payload for over-limit. Confirmed at `4ee5552` (`cms.js:222-227`, `preview-rows.ts:68-73`) |
| 14 | Should-Fix | Reddit preview checks title 300 only and never the body 10000 code-point limit from Distribution (`cms.js:76-83`, `preview-rows.ts:53-56`) | Fixed. Title 300 and body 10000 both trip over-limit. Confirmed at `4ee5552` (`cms.js:219-221`, `preview-rows.ts:66-73`) |
| 15 | Should-Fix | CI `e2e` timed out after Sandpack keep-alive left `server.close()` hanging, and `build:phase-b` ran inside the 30s test | Fixed. `sandbox.spec.ts` closes connections; CI e2e runs `build:phase-b` before Playwright. Confirmed at `4ee5552`; CI `e2e` green |
| 16 | Blocker | `POST /api/distribute/<platform>/` reads platform secrets only from `process.env` (`[platform].ts:10-27`, `:50`). On Cloudflare Pages the Worker env is `context.locals.runtime.env`, so configured `DEVTO_API_KEY`, Hashnode, X, and Bluesky secrets never enable the API path in production | Fixed. Confirmed at `02a1c5b`: `secretsFromLocals` (`distribute.ts:69-87`) prefers `locals.runtime.env`, falls back to `process.env`; route uses `secretsFromLocals(context.locals)` (`[platform].ts:30`); Vitest covers prefer-runtime and process fallback |
| 17 | Should-Fix | At `02a1c5b`, `paintPreviews` on every Keystatic `MutationObserver` tick could freeze Chromium via Reddit `bodyText()`, and a repaint detached in-flight distribute result nodes (`cms.js` paint path) | Fixed in `6a6b467`. Debounces via `schedulePreviews` (50ms) and restores same-entry results from `platformResults` (`cms.js:24`, `:503-508`, `:247-249`, `:272-275`) |
| 18 | Nit | `godboltUrl` builds `https://godbolt.org/#lang=...&source=...` (`sandbox.ts:62-64`). Compiler Explorer does not treat that hash as editor client state, so the Godbolt iframe may not show the fixture source | Open |
| 19 | Nit | `PreviewDrawer` in `previews.tsx` is unused; the live drawer is `cms.js`. `previews.tsx:29-35` cannot disable an API button because `previewRows` rewrites over-limit API buttons to `Copy` | Open |
| 20 | Should-Fix | `platformResults` is never cleared on Discard, path change, or draft id change, so `paintPreviews` can restore another entry's distribute outcome after discard or navigation (`cms.js:24`, `:247-249`, `:568-577`) | Fixed. Confirmed at `cdd195b`: `clearPlatformResults` (`cms.js:191-193`), `syncResultsScope` on `draftId()` change (`:195-200`, `:203`), Discard clears then repaints (`:588-593`) |
| 21 | Should-Fix | `showResult` / in-flight `distribute` do not check `resultsForId` / `draftId()`, so a late response after Discard or path change writes back into `platformResults` and the current row (`cms.js:286-295`, `:297-358`) | Fixed. Confirmed at `75a8981`: `bumpResultsGeneration` on Discard and path change (`cms.js:196-199`, `:206`, `:634`); `resultStillCurrent` requires matching `requestGeneration` (`cms.js:292-297`, `:301`, `:309`) |
| 22 | Should-Fix | `companionField` clears on Discard only; path / `draftId()` change via `syncResultsScope` leaves the previous entry's companion, so X/LinkedIn/Bluesky counts and payloads stay wrong after navigation (`cms.js:19-22`, `:195-201`, `:602`) | Fixed. Confirmed at `8d2098c`: `syncResultsScope` clears `companionField.value` on draft id change (`cms.js:195-201`) |
| 23 | Nit | `[REQ-XPOST-001]` Vitest only asserts `cms.js` contains `clearPlatformResults` / `syncResultsScope` / `resultStillCurrent` strings, not Discard or path-change clear behavior (`preview.test.ts:42-45`) | Open |

## Validation

Each check is one of `local`, `CI`, `unavailable`, or `not applicable`.

| Check | Record |
| --- | --- |
| `pnpm install --frozen-lockfile` | local |
| `pnpm tokens:check` | local |
| `pnpm typecheck` | local |
| `pnpm lint` | local |
| `pnpm format:check` | local |
| `pnpm lint:styles` | local |
| `pnpm lint:design-values` | local |
| `pnpm design:lint` | local |
| `pnpm design:drift` | local |
| `pnpm build` | local |
| `pnpm test` | local |
| `pnpm test:coverage` | unavailable |
| `pnpm traceability` | local |
| `pnpm e2e` | local |
| `pnpm seo:test` | local |
| `pnpm seo:check` | unavailable |
| Fresh-context Gate 2 PRD review | local |
| Fresh-context Gate 4 spec review | local |
| Fresh-context Gate 6 plan review | local |
| Fresh-context Gate 10 code review | local |
| GitHub Actions | unavailable |

Wave B local verification exited `0` on 2026-12-18 with
Node 22.24.0 and pnpm 10.34.10. `pnpm test:coverage` is
statements 97.43% (1102/1131), branches 90.43% (813/899),
functions 98.93% (185/187), and lines 97.48% (1084/1112).
`pnpm traceability` reports every active harness, Wave A,
and Wave B requirement, including `REQ-READ-008` and
`REQ-XPOST-001` through `REQ-XPOST-003`. `pnpm e2e` passed
47 tests on `desktop-chromium` and `iphone-webkit`
(`iPhone 15`). `pnpm seo:check` passed 3 tests. `git diff`
of `SDD/design/` is empty. Independent Gate 10 Wave B
review at `02a1c5b` is Pass: findings 11-16 Fixed; open
Nits were then 8, 10, 17, and 18. Vitest on that head
passed 229 tests. GitHub Actions on `4ee5552` was green
(`e2e`, `ci-pass`). Post-Pass Gate 10 review of `6a6b467`
at HEAD `4d0b324` is Changes needed: finding 17 Fixed;
finding 20 Open then. Independent Gate 10 review of
`cdd195b` is Changes needed: finding 20 Fixed; findings
21–22 Open Should-Fix; Nits 8, 10, 18, 19, and 23 Open.
Independent Gate 10 review of `8d2098c` is Changes
needed: finding 22 Fixed; finding 21 Open for Discard
(path-change half Fixed); Nits 8, 10, 18, 19, and 23 Open.
Independent Gate 10 review of `75a8981` is Pass: finding
21 Fixed including Discard; finding 22 Fixed; no new
Blocker or Should-Fix; Nits 8, 10, 18, 19, and 23 Open.
`REQ-READ-008` and `REQ-XPOST-001`–`003` still hold.

### Keystatic Cloudflare Pages production fix

Independent Gate 10 review of the Keystatic GitHub
`pathPrefix`, Cloudflare Pages trailing-slash worker
redirect, `astro-env-server` secret fallback, and release
`PUBLIC_*` build env change is Pass (0 Blockers, 0
Should-Fix after fixes). Covers `REQ-CMS-001` and
`REQ-HAR-012`.

### Findings, Gate 10 code review (`/keystatic/` `[object Object]`)

Independent fresh-context Gate 10 review of
`cursor/bugfix-keystatic-object-object-8648` vs
`origin/main` on 2026-12-19 found 1 Blocker, 3
Should-Fix, and 1 Nit. A second independent
fresh-context re-review after fixes is Pass: all five
findings Fixed; 0 Blockers, 0 Should-Fix. Covers
`REQ-CMS-001`.

| # | Severity | Finding | State |
| --- | --- | --- | --- |
| 1 | Blocker | `wrangler.toml` with `pages_build_output_dir` would make Wrangler the Pages source of truth and risk wiping dashboard env vars on deploy | Fixed. No `pages_build_output_dir`. Release still deploys `apps/blog/dist`. Local-only `wrangler.toml` keeps D1 + `disable_nodejs_process_v2` for `pages dev` |
| 2 | Should-Fix | Build-chunk Vitest silently returned when `dist` was missing, so CI unit never asserted the guard | Fixed. `test.skipIf(!existsSync(...chunks))` |
| 3 | Should-Fix | Vite `isNode` transform no-oped if the Astro needle drifted | Fixed. Plugin throws when the source string is missing |
| 4 | Should-Fix | Release deploy had diverged from the 001 harness `apps/blog/dist` path | Fixed. Release deploy path unchanged |
| 5 | Nit | Middleware `[object Object]` early-return is not the SSR fix | Fixed. Guard kept; tests attribute the root fix to the Vite Cloudflare-Workers `isNode` patch |

### Findings, Gate 10 code review (CMS companion panel)

Independent fresh-context Gate 10 review of
`bugfix__cms_companion_panel_style` vs `origin/main`
on 2026-12-19 found 1 Blocker, 3 Should-Fix, and
3 Nits. Re-review after fixes found 0 Blockers,
2 Should-Fix. Final fixes clear `pauseDrafts` when
leaving the entry editor path, make the Keystatic e2e
lock atomic with PID/staleness, restore TSDoc on
`syncCmsCss`/`main`, assert overflow with the Previews
drawer open, and exclude Series from companion tools.
Verdict: Pass. 0 Blockers, 0 Should-Fix. Open Nits 8,
10, 18, 19, and 23 remain from Wave B. Covers
`REQ-CMS-001`–`003`, `REQ-XPOST-001`–`003`, and
`REQ-DES-001`.

| # | Severity | Finding | State |
| --- | --- | --- | --- |
| 24 | Blocker | Companion panel unstyled and shown on dashboard/login | Fixed. Structural `cms.css`, entry-route scoping, collapsible Previews `<details>` |
| 25 | Should-Fix | Successful `publish()` left `pauseDrafts` true for the SPA session | Fixed. Cleared when leaving entry editor path in `mount()` |
| 26 | Should-Fix | Keystatic e2e lock create was non-atomic | Fixed. Single `writeFileSync(..., { flag: "wx" })` with PID/staleness |
| 27 | Should-Fix | Overflow not asserted with Previews drawer open | Fixed. `preview.spec.ts` checks `scrollWidth <= clientWidth` |
| 28 | Nit | `isEntryEditorPath` included Series | Fixed. Posts/notes/chapters only |

### Findings, Gate 10 code review (`REQ-CMS-002` draft restore)

Independent fresh-context Gate 10 review of
`bugfix__req_cms_002_draft_restore` vs `origin/main`
covers `REQ-CMS-001` and `REQ-CMS-002`. First pass:
Changes needed (findings 32–34). Fixes landed. Re-review
verdict: Pass. A later independent review on
2026-12-19 found finding 35 (Blocker), 36
(Should-Fix), and 37 (Nit). Fixes landed.

| # | Severity | Finding | State |
| --- | --- | --- | --- |
| 29 | Should-Fix | `cms.js` restored only the body, hardcoded `collection: "notes"` and `tags: ""`, and skipped the newer-than-saved check | Fixed. Captures route collection and tags, compares `updatedAt` to form `Updated`, restores title/slug/description/tags/body through React-aware setters |
| 30 | Should-Fix | Middleware could inject `/cms.css` before `<!DOCTYPE html>`; plain `/cms.js` stayed cacheable for 4 hours after deploy | Fixed. Fingerprinted `cms.<hash>.{css,js}` with `sha384` SRI, head-safe `injectCmsShell`, `_headers` immutable cache, Keystatic HTML `no-store` |
| 31 | Should-Fix | Empty tokens left the companion panel in UA Times with zero spacing | Fixed. Stylelint-clean `font: menu`, form `revert`, and height spacers in `cms.css` |
| 32 | Blocker | Spec text required the companion script inside `<head>` while `injectCmsShell` deferred it before `</body>` | Fixed. Spec and tests require stylesheet in `<head>` and deferred fingerprinted script (body end is allowed) |
| 33 | Should-Fix | `restore()` could latch `applied` before Title/Description controls mounted | Fixed. Waits for Title when the draft has a title; sets `applied` only after `recordMatchesForm` |
| 34 | Should-Fix | Discard cleared controls without React-aware setters and left item routes empty | Fixed. Uses `setControlValue` / `setBodyText`; item routes reload after draft clear to show the saved entry |
| 35 | Blocker | `setTags` only filled existing `Tag` inputs and never drove Keystatic’s Tags `Add` modal, so create/untagged restore could not restore tags | Fixed. `tagsFromForm` reads Tags list rows; `setTags` clears and re-adds via the Add dialog |
| 36 | Should-Fix | Playwright did not assert tag capture or restore for `@REQ-CMS-002` | Fixed. `cms.spec.ts` adds `linux`/`systems`, asserts stored `tags`/`slug`, and asserts Tags rows after reload |
| 37 | Nit | `isBrowserDraftNewer` duplicated in `cms.js` and `drafts.ts` with different nullish handling | Fixed. `cms.js` treats `undefined` like `drafts.ts` |
| 38 | Blocker | `restore()` had no re-entrancy guard; `schedule()` could overwrite drafts mid-`setTags` | Fixed. `restoring` flag clears the save timer and blocks concurrent restore/`schedule` |
| 39 | Blocker | Empty-state `role="row"` stalled `clearTags`; `addTag` did not wait for the dialog to close | Fixed. `tagRows` requires `aria-label` + delete button; `addTag` waits for dialog unmount |
| 40 | Blocker | Keystatic labels the slug as `Slug*`, so slug was never captured or restored | Fixed. Lookups use `["Slug", "Slug*"]` |
| 41 | Should-Fix | Tag add/remove via the modal/list did not call `schedule()` | Fixed. `syncTagsSchedule` on Keystatic DOM mutations |
| 42 | Should-Fix | No Playwright item-route older/newer restore coverage | Open. Unit tests cover `isBrowserDraftNewer`; create-route multi-field restore is covered |
| 43 | Blocker | CI `pnpm lint` failed on a non-null assertion in `cms-assets.test.ts` | Fixed. Narrow `manifest` after `expect(...).not.toBeNull()` |
| 44 | Blocker | Observer `restore()` re-applied a stale draft while Playwright added Tags, so CI never saw `linux`/`systems` rows | Fixed. Latch `restorePass` after the first completed restore decision on a route; skip restore while a dialog is open |
| 45 | Blocker | Keystatic `createItem` returns false until `/api/keystatic/tree` loads, so a fast Publish click left the create form unchanged while status said `Saved locally.` | Fixed. Create-route Publish retries the save control until the route leaves create or reports `Publish failed. save ignored` |

Independent Gate 10 re-review after findings 35–41:
Verdict: Pass. 0 Blockers. Open Should-Fix 42 remains.
Findings 43–45 landed after CI on `a46ea5b`.

NEVER record a check as passed that did not run.
