---
status: Draft
---

# Status

File: `SDD/prd/002-blog-v1/status.md`.

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: Plan

The [PRD](prd.md) is `Approved`. The owner approved it at
Gate 2 on 2026-12-18 with "Defaults, Approved 002 PRD".
The [spec](spec.md) is `Approved`. The owner approved it at
Gate 4 on 2026-12-18 with "Defaults, Approved 002". The
Gate 4 fresh-context spec review on 2026-12-18 gave the
verdict Pass. See [Review](#review). The [plan](plan.md) is
`Draft`. Gate 6 fresh-context plan review has not run. The
author of the plan does not review it. The next step is
that review.

## Approvals

| Date | Gate | Owner's words |
| --- | --- | --- |
| 2026-12-18 | PRD | "Defaults, Approved 002 PRD" |
| 2026-12-18 | Spec | "Defaults, Approved 002" |
| pending | Plan | pending |

The Plan row stays pending until the owner approves Gate 6.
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

Verdict: pending. Gate 6 fresh-context review of
[plan](plan.md) has not run. The author of the plan does
not review it. Follow
[review](../../_shared/skills/review/SKILL.md).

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

## Validation

Each check is one of `local`, `CI`, `unavailable`, or `not applicable`.

| Check | Record |
| --- | --- |
| `pnpm traceability` | local |
| `pnpm design:lint` | local |
| `pnpm design:drift` | local |
| `pnpm tokens:check` | local |
| `pnpm format:check` | local |
| `pnpm lint` | local |
| Fresh-context Gate 2 PRD review | local |
| Fresh-context Gate 4 spec review | local |
| Fresh-context Gate 6 plan review | unavailable |
| GitHub Actions | unavailable |

All six local checks exited `0` on 2026-12-18 for this
plan draft, with Node 22.24.0 and pnpm 10.34.10.
`pnpm format:check` skips `SDD/` through
`.prettierignore`. `git diff` of `SDD/design/` is empty.
GitHub Actions did not run. The Gate 6 plan review has
not run.

NEVER record a check as passed that did not run.
