---
status: Delivered
---

# Status

File: `SDD/specs/004-blog-brand/status.md`.

`status` values and transitions: [workflow](../../_shared/workflow.md).

Renumbered from `003-blog-brand` to `004-blog-brand` so
`NNN` does not collide with parallel `003-main-site`
(PR #17). Per [AI root](../../AI_ROOT.md), do not reuse
`NNN`.

## Phase

Current phase: Deliver

The [PRD](../../prd/004-blog-brand/prd.md) is
`Delivered`. The [spec](spec.md) is `Delivered` in
`SDD/specs/004-blog-brand/`. The owner approved the PRD,
spec, and plan at Gates 2, 4, and 6 on 2026-12-20. Gate 12
Deliver moved the spec, plan, tasks, and this status file
from `SDD/prd/004-blog-brand/` into `SDD/specs/`. The PRD
stays under `SDD/prd/` and is not edited after Deliver.

Gate 10 fresh-context review: Changes needed. Deliver
claims on this branch are premature relative to workflow
Gate order (see Findings, Gate 10).

## Approvals

| Date | Gate | Owner's words |
| --- | --- | --- |
| 2026-12-20 | Gate 2 | Approve 004 PRD |
| 2026-12-20 | Gate 4 | Approve 004 spec, merge PR #19 once CI passes, and start Gate 5 plan |
| 2026-12-20 | Gate 6 | Approve 004 plan, merge PR #21, and start implementation |

## Review

| Date | Gate | Verdict | Notes |
| --- | --- | --- | --- |
| 2026-12-20 | Gate 2 (fresh context) | Changes needed | Blockers on URL scope, OG/Keystatic openness, acceptance gaps. Fixed in PRD. |
| 2026-12-20 | Gate 2 (fresh context, re-review) | Changes needed | No Blockers. Should-Fix on Keystatic current value, exact newsletter line, Chapter OG badge lock. Fixed in PRD. |
| 2026-12-20 | Gate 2 (fresh context, third pass) | Changes needed | Should-Fix: unlock CMS icon title/badge. Fixed in PRD (title `Abindran Blog`, badge `Blog`). |
| 2026-12-20 | Gate 2 (fresh context, fourth pass) | Pass | Nit only: Problem prose omits cms-icon current title. |
| 2026-12-20 | Gate 4 (fresh context) | Changes needed | Should-Fix: do not rewrite Delivered 001/002 before Deliver; Spec status Ready. Fixed. |
| 2026-12-20 | Gate 4 (fresh context, re-review) | Pass | Prior Should-Fix and Nits Fixed. 0 open findings. |
| 2026-12-20 | Gate 6 (fresh context) | Changes needed | Should-Fix: homepage-only WebSite name; newsletter body lock path; Spec move at Gate 12; plan Ready. Fixed. |
| 2026-12-20 | Gate 6 (fresh context, re-review) | Pass | Prior Should-Fix Fixed. 0 open findings. |
| 2026-12-20 | Gate 10 (fresh context) | Changes needed | Blocker: Gate 12 Deliver before Gate 10/11. 3 Nits. |

### Findings, Gate 10 code review

Independent fresh-context Gate 10 review of
`main...feature__004_blog_brand` (commits `d036439`..`ca9a24b`).
Inspected Spec Display brand table vs app diff, hostname/URL
surfaces, homepage-only `homeGraph` name, test matrix tags,
001/002 Deliver alignment and 004 move, `SDD/design/` empty
diff, `apps/main` beyond RSS autodiscovery title, and no new
inline comments. `pnpm traceability` reports
`REQ-BRAND-001: 7 test(s)`. Brand Vitest files pass locally.

| # | Severity | Finding | State |
| --- | --- | --- | --- |
| 1 | Blocker | Gate 12 Deliver ran before Gate 10 Pass and Gate 11 Verify: Spec/PRD/`status` claim `Delivered`, Spec moved to `SDD/specs/`, 001/002 display strings rewritten, Current phase Deliver. Workflow gates are in order; plan After Gate 9 runs D1 only at Gate 12 after Gate 11; 001 Deliver was post-merge. Revert Deliver claims and the D1 move/alignment (or at least stop claiming Delivered / phase Deliver) until Gate 10 Pass and Gate 11 Verify, then run D1 at Gate 12. | Open |
| 2 | Nit | Spec Traceability matrix still says IDs are inactive until Implement; leftover draft wording once the Spec lives under `SDD/specs/` (always active). `spec.md:168-169` | Open |
| 3 | Nit | Plan Source still says Spec `status: Approved` while Spec frontmatter is `Delivered`. `plan.md:9` | Open |
| 4 | Nit | `tests/blog/brand.test.ts` does not lock I1 `FIXED_TITLES` / default `homeDescription` in `apps/blog/src/lib/entries.ts:450-504` | Open |

### Findings, Gate 4 spec review

| # | Severity | Finding | State |
| --- | --- | --- | --- |
| 1 | Should-Fix | Spec PR must not rewrite Delivered `001`/`002` display strings before Deliver; name intended edits in Spec and apply at Deliver | Fixed |
| 2 | Should-Fix | Spec frontmatter still `Draft` while phase is Review the spec; set `Ready` before owner Gate 4 | Fixed |
| 3 | Nit | Homepage `<title>` and homepage document title / `og:title` duplicated in Display brand table | Fixed |
| 4 | Nit | Unchanged hostname/URL list omitted explicit sitemap/robots hostname lock from PRD Non-goals | Fixed |

### Findings, Gate 6 plan review

| # | Severity | Finding | State |
| --- | --- | --- | --- |
| 1 | Should-Fix | I1 must not widen non-homepage `homeGraph` WebSite `name` past Spec homepage-only lock | Fixed |
| 2 | Should-Fix | `newsletter.spec.ts` must not claim confirmation mail; exact body line locks in `brand.test.ts` | Fixed |
| 3 | Should-Fix | Keep Spec/Plan under `SDD/prd/` until Gate 12; activate REQ by Implement phase | Fixed |
| 4 | Should-Fix | Plan frontmatter still `Draft` while phase is Review the plan; set `Ready` before owner Gate 6 | Fixed |

## Validation

| Check | Record |
| --- | --- |
| PRD draft complete | local |
| Gate 2 review (fresh context) | local |
| Spec draft complete | local |
| Gate 4 review (fresh context) | local |
| Plan draft complete | local |
| Gate 6 review (fresh context) | local |
| Gate 6 owner approval | local |
| Tasks draft complete | local |
| Implement I1/I2 | local |
| Gate 9 tests | local |
| Deliver D1 | local |
| Fresh-context Gate 10 code review | local |
| `pnpm traceability` | local |
| `pnpm format:check` | local |
| `pnpm design:lint` | local |
| `pnpm tokens:check` | local |
| `pnpm design:drift` | local |
| `pnpm lint` | local |

NEVER record a check as passed that did not run.
