---
status: Ready
---

# Status

File: `SDD/prd/007-activity-heatmap/status.md`.

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: Review the PRD

The [PRD](prd.md) is `Ready`. Waiting on owner Gate 2
approval. Do not invent an Approvals row. Follow
[Review](#review).

## Approvals

| Date | Gate | Owner's words |
| --- | --- | --- |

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

## Validation

Each check is one of `local`, `CI`, `unavailable`, or
`not applicable`.

| Check | Record |
| --- | --- |
| PRD draft complete | local |
| Gate 2 review (fresh context) | local |
| Gate 2 owner approval | not applicable |
| `pnpm traceability` | local |
| `pnpm format:check` | local |
| `pnpm tokens:check` | local |
| `pnpm design:lint` | local |
| `pnpm design:drift` | local |
| `pnpm lint:design-values` | local |
