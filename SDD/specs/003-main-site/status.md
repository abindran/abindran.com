---
status: Delivered
---

# Status

File: `SDD/specs/003-main-site/status.md`.

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: Deliver

The [PRD](../../prd/003-main-site/prd.md) is `Delivered`.
The [spec](spec.md) is `Delivered` in
`SDD/specs/003-main-site/`. The owner approved the PRD,
spec, and plan at Gates 2, 4, and 6 on 2026-12-20. Gates
7–11 Implement, Tests, code review, and Verify are
complete on branch `feature__003_main_site`. Gate 12
Deliver moves the spec, plan, tasks, and this status file
here from `SDD/prd/003-main-site/`. The PRD stays under
`SDD/prd/` and is not edited after Deliver. See
[Review](#review).

## Approvals

| Date | Gate | Owner's words |
| --- | --- | --- |
| 2026-12-20 | Gate 2 | "Approved" |
| 2026-12-20 | Gate 4 | "Approve 003 spec, merge PR #20 once CI passes, and start Gate 5 plan" |
| 2026-12-20 | Gate 6 | "Approve 003 plan (no trailing slash), merge PR #22 once CI passes, and start implementation" |

The Gate 2 approval accepted all six recommended
open-question defaults in the PRD:

1. Widen Keystatic GitHub storage to the repo root so
   Keystatic edits `packages/profile/profile.json` and
   `apps/main` directly while keeping `@abindran/profile`
   as the single source of truth; preserve CMS SRI,
   fingerprinting, and trailing-slash security.
2. Store featured projects as a Keystatic collection under
   `apps/main/src/content/projects/` (or equivalent under
   `apps/main`).
3. Latest posts count = 3 across Posts, Notes, and Series
   using `002-blog-v1` ordering.
4. Add optional `email` field beside `sameAs` in
   `@abindran/profile`, rendered as `mailto:` on
   `abindran.com` and omitted from JSON-LD `sameAs`.
5. Keep the existing manual release-tag deploy workflow
   (CMS publish commits to `main`; the next release deploys
   both apps).
6. Keep `REQ-MAIN-012` persisted dark/light toggle on
   `abindran.com` matching Abindran Blog.

The Gate 4 approval accepted the Gate 3 Spec, including
Spec Decision 7 (no Tailwind; generated CSS custom
properties only), and directed Gate 5 plan work to start
after PR #20 merged.

The Gate 6 approval accepted the Gate 5 Plan and Open
question 1 recommended default: keep shipped
`websiteNode` / SEO WebSite `url` as the origin without a
trailing slash (`https://abindran.com`), and treat the Spec
sample trailing-slash form as prose to align at Deliver.
Implementation starts after PR #22 merged.

## Review

### PRD

Verdict: Pass. The Gate 2 fresh-context PRD review of
`SDD/prd/003-main-site/prd.md` found Changes needed on the
first pass (0 Blockers, 3 Should-Fix, 4 Nits). The Should-Fix
findings were fixed. A second independent fresh-context
review of the revised PRD found 0 Blockers, 0 Should-Fix,
and 0 Nits. Verdict: Pass. The author did not review this
PRD. The owner approved the PRD at Gate 2 on 2026-12-20
with "Approved". Follow
[review](../../_shared/skills/review/SKILL.md).

- PRD. Gate 2 fresh-context review (first pass). Verdict:
  Changes needed. 0 Blockers, 3 Should-Fix, 4 Nits.
- PRD. Gate 2 fresh-context review (recheck after fixes).
  Verdict: Pass. 0 Blockers, 0 Should-Fix, 0 Nits.
- PRD. Gate 2 owner approval on 2026-12-20. Owner's words:
  "Approved".

### Findings, Gate 2 PRD review

Recorded against the first-pass draft before the review
fixes.

| # | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| 1 | Should-Fix | `REQ-MAIN-002` role or focus line had no source, was missing from `REQ-MAIN-006`, and was omitted from the scenario | Fixed. Optional CMS-managed role or focus field, empty-omit behavior, scenarios, and `REQ-MAIN-006` inventory |
| 2 | Should-Fix | Open question 6 recommended a persisted dark/light toggle with no REQ ID | Fixed. Added `REQ-MAIN-012` |
| 3 | Should-Fix | `REQ-MAIN-006` preserved CMS SRI/security but not draft persistence and one-tap publish | Fixed. Draft restore and one-tap publish are in `REQ-MAIN-006` |
| 4 | Nit | `REQ-MAIN-004` left "latest" unbounded | Fixed. Cap of 3 with `002-blog-v1` feed order |
| 5 | Nit | `REQ-MAIN-006` scenario omitted social/contact edits | Fixed |
| 6 | Nit | `REQ-MAIN-011` hard-coded `720px` / `44px` | Fixed. Uses `content` and `touch` token names |
| 7 | Nit | Status Validation marked the pending review `not applicable` | Fixed in this status file |

### Spec

Verdict: Pass. The Gate 4 fresh-context spec review of
`SDD/prd/003-main-site/spec.md` found Changes needed on the
first pass (0 Blockers, 4 Should-Fix, 4 Nits). The
Should-Fix findings and the Nits were fixed. A second
independent fresh-context re-review found 0 Blockers, 0
Should-Fix, and 1 Nit (fixed: Decision header count). The
author did not review this spec. The owner approved the
spec at Gate 4 on 2026-12-20. Follow
[review](../../_shared/skills/review/SKILL.md).

- Spec. Gate 4 fresh-context review (first pass). Verdict:
  Changes needed. 0 Blockers, 4 Should-Fix, 4 Nits.
- Spec. Gate 4 fresh-context re-review after fixes. Verdict:
  Pass. 0 Blockers, 0 Should-Fix, 1 Nit (fixed).
- Spec. Gate 4 owner approval on 2026-12-20. Owner's words:
  "Approve 003 spec, merge PR #20 once CI passes, and
  start Gate 5 plan".

### Findings, Gate 4 spec review

Recorded against the first-pass draft before the review
fixes. Line numbers referred to the draft under
`SDD/specs/003-main-site/` before the draft was moved to
`SDD/prd/003-main-site/` so `pnpm traceability` stays green
until Implement.

| # | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| 1 | Should-Fix | Decision #3 said “Exactly three” while PRD/`slice(0, 3)`/`REQ-MAIN-004` empty state are at most three | Fixed. Decision #3 and `REQ-MAIN-004` say at most three |
| 2 | Should-Fix | Spec frontmatter/`status` stayed `Draft` while Gate 4 review was requested | Fixed. Spec and feature status are `Ready` |
| 3 | Should-Fix | Profile/projects draft persistence lacked a concrete record shape | Fixed. `MainDraftRecord` schema with serialization fields |
| 4 | Should-Fix | Companion mount was not required on Profile and Projects Keystatic routes | Fixed. Normative mount paths and collection ids |
| 5 | Nit | RSS autodiscovery sample used post-`004` title while text allowed interim hostname | Fixed. Sample shows shipped `blog.abindran.com` title |
| 6 | Nit | PRD names Tailwind theme keys; Spec forbids Tailwind without a Decisions reconciliation | Fixed. Decision 7: no Tailwind; CSS custom properties only |
| 7 | Nit | Profile schema did not state `bio` is the only intro field | Fixed |
| 8 | Nit | Forbidding JSON-LD `email` and optional series chapter-count were underspecified | Fixed. Decision 4 covers JSON-LD `email`; series cards omit chapter count |
| 9 | Nit | Decisions intro said “six defaults” while listing seven decisions | Fixed. Intro names six Gate 2 defaults plus one Spec decision |

### Plan

Verdict: Pass. The Gate 6 fresh-context plan review of
`SDD/prd/003-main-site/plan.md` found Changes needed on
the first pass (2 Blockers, 2 Should-Fix, 2 Nits). Those
findings were fixed. A second independent fresh-context
re-review found Changes needed (0 Blockers, 1 Should-Fix,
1 Nit). Those findings were fixed. A third independent
fresh-context re-review found 0 Blockers, 0 Should-Fix,
and 0 Nits. Verdict: Pass. The author did not review this
plan. The owner approved the plan at Gate 6 on 2026-12-20.
Follow [review](../../_shared/skills/review/SKILL.md).

- Plan. Gate 6 fresh-context review (first pass). Verdict:
  Changes needed. 2 Blockers, 2 Should-Fix, 2 Nits.
- Plan. Gate 6 fresh-context re-review after fixes.
  Verdict: Changes needed. 0 Blockers, 1 Should-Fix, 1 Nit.
- Plan. Gate 6 fresh-context re-review (third pass).
  Verdict: Pass. 0 Blockers, 0 Should-Fix, 0 Nits.
- Plan. Gate 6 owner approval on 2026-12-20. Owner's words:
  "Approve 003 plan (no trailing slash), merge PR #22 once
  CI passes, and start implementation". Open question 1:
  keep shipped origin without trailing slash.

### Findings, Gate 6 plan review

Recorded against the first-pass draft before the review
fixes. Line numbers refer to `plan.md` at that draft.

| # | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| 1 | Blocker | Plan claimed Gate 6 Pass while `status.md` still said pending | Fixed. Pass recorded only after independent review Pass |
| 2 | Blocker | A6 edited crawl INP sampling but omitted `scripts/seo/rules.ts` main `SEO_CWV_INP` enforcement | Fixed. A6 edits `rules.ts` and matching SEO tests |
| 3 | Should-Fix | B2 made `automation/blog/cms.spec.ts` optional while the Spec matrix requires it for `REQ-MAIN-006` | Fixed. B2 requires `@REQ-MAIN-006` in `cms.spec.ts` plus `cms-main.spec.ts` |
| 4 | Should-Fix | Plan kept shipped WebSite `url` (no trailing slash) over Spec prose without an owner question | Fixed. Open question 1 + Owner-only; Implement waits for Gate 6 |
| 5 | Nit | Homepage description selection did not name `index.astro` / main helper vs blog `homeDescription` | Fixed in A4 |
| 6 | Nit | A6 tagged `REQ-MAIN-008`/`009` though it only adds INP enforcement | Fixed. A6 is `010`/`012` |
| 7 | Should-Fix | Second-pass: Open questions still said None while URL conflict remained | Fixed. Open question 1 added |
| 8 | Nit | Second-pass: Plan wording could read as Gate 6 review already finished | Fixed before third-pass Pass |

### Code

Verdict: Pass. The Gate 10 fresh-context code review of
`feature__003_main_site` (`origin/main...HEAD`) found
Changes needed on the first pass (0 Blockers, 4
Should-Fix, 0 Nits). Those Should-Fix findings were fixed.
A second independent fresh-context review found 1 Blocker
(custom project YAML scanner treated Keystatic `>-` /
`|-` indicators as values). That Blocker was fixed by
loading with `yaml`. A third independent fresh-context
review found 0 Blockers, 0 Should-Fix, and 1 Nit (test
named block scalars while only covering folded). That Nit
was fixed. Verdict: Pass. The author did not review this
code. Follow
[review](../../_shared/skills/review/SKILL.md).

- Code. Gate 10 fresh-context review (first pass). Verdict:
  Changes needed. 0 Blockers, 4 Should-Fix, 0 Nits.
- Code. Gate 10 fresh-context review (recheck after
  Should-Fix fixes). Verdict: Changes needed. 1 Blocker,
  0 Should-Fix, 0 Nits.
- Code. Gate 10 fresh-context review (recheck after YAML
  fix). Verdict: Pass. 0 Blockers, 0 Should-Fix, 1 Nit
  (fixed).

### Findings, Gate 10 code review

Recorded against the first-pass and recheck drafts before
the review fixes.

| # | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| 1 | Should-Fix | `packages/profile/src/index.ts:44` — `parseProfile` defaults omitted `bio` to `""`, but Spec Profile schema only permits omitting `role` and `email` | Fixed. Spec documents omitted empty `bio` as `""`; unit coverage added |
| 2 | Should-Fix | `apps/blog/keystatic.config.ts:124` — Projects `tags` reuses unconstrained blog tags (no max 8, slug pattern, or ≤80), so Keystatic fields do not match the Spec featured-projects schema | Fixed. `projectTags` enforces max 8, slug pattern, and ≤80 |
| 3 | Should-Fix | `automation/main/home.spec.ts:4` — `@REQ-MAIN-001` Playwright case never asserts document order of bio → projects → latest → connect | Fixed. Homepage e2e asserts section document order |
| 4 | Should-Fix | `automation/main/cms-main.spec.ts:73` — after Profile draft restore, the test discards the Profile draft and never asserts Profile Publish succeeds per `REQ-MAIN-006` | Fixed. Profile Publish asserted with cleanup |
| 5 | Blocker | `apps/main/src/lib/projects.ts` — `parseProjectYaml` treated Keystatic folded/block scalars (`>-` / `|-`) as literal values instead of prose | Fixed. Load with `yaml@2.9.1`; fixtures cover `>-` and `|-` |
| 6 | Nit | `tests/main/projects.test.ts` — test claimed folded and block scalars but only exercised `>-` | Fixed. Added `block-epsilon.yaml` with `|-` |

## Validation

Each check is one of `local`, `CI`, `unavailable`, or
`not applicable`.

| Check | Record |
| --- | --- |
| `pnpm tokens:check` | local |
| `pnpm typecheck` | local |
| `pnpm lint` | local |
| `pnpm format:check` | local |
| `pnpm lint:styles` | local |
| `pnpm lint:design-values` | local |
| `pnpm design:lint` | local |
| `pnpm design:drift` | local |
| `pnpm traceability` | local |
| `pnpm test:coverage` | local |
| `pnpm build` | local |
| `pnpm seo:test` | local |
| `pnpm e2e` | local |
| Fresh-context Gate 2 PRD review | local |
| Fresh-context Gate 4 spec review | local |
| Fresh-context Gate 6 plan review | local |
| Fresh-context Gate 10 code review | local |
| GitHub Actions | unavailable |
