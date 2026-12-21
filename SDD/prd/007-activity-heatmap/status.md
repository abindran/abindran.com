---
status: Approved
---

# Status

File: `SDD/prd/007-activity-heatmap/status.md`.

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: Spec

The [PRD](prd.md) is `Approved`. The [spec](spec.md) is
`Approved` after Gate 4 fresh-context review Pass and owner
pre-approval to proceed through Spec and Plan. Next is Gate
5 Plan. Pause after Plan for owner review + LeetCode
username / optional HTB config before Gate 7 Feature.
Follow [Review](#review).

## Approvals

| Date | Gate | Owner's words |
| --- | --- | --- |
| 2026-12-21 | Gate 2 | Explicitly approved Gate 2 with ALL 8 recommended defaults from the PRD, and approved proceeding through Spec and Plan (we will pause after Plan for owner review + LeetCode username / optional HTB config before Gate 7 Feature). |
| 2026-12-21 | Gate 4 | Explicitly approved Gate 2 with ALL 8 recommended defaults from the PRD, and approved proceeding through Spec and Plan (we will pause after Plan for owner review + LeetCode username / optional HTB config before Gate 7 Feature). |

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
| `pnpm traceability` | local |
| `pnpm format:check` | local |
| `pnpm tokens:check` | local |
| `pnpm design:lint` | local |
| `pnpm design:drift` | local |
