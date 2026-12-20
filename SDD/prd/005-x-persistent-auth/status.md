---
status: Ready
---

# Status

File: `SDD/prd/005-x-persistent-auth/status.md`.

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: Review the spec

The [PRD](prd.md) is `Approved`. The [spec](spec.md) is
`Ready` for Gate 4 owner approval. No Gate 5 Plan or
implementation in this change. Follow [Review](#review).

## Approvals

| Date | Gate | Owner's words |
| --- | --- | --- |
| 2026-12-20 | Gate 2 | Approved |

## Review

### PRD

Verdict: Pass. The Gate 2 fresh-context PRD review of
`SDD/prd/005-x-persistent-auth/prd.md` found Changes needed
on the first pass (0 Blockers, 2 Should-Fix, 1 Nit). Those
findings were fixed. A second independent fresh-context
re-review found 0 Blockers, 0 Should-Fix, and 0 Nits.
Verdict: Pass. The author did not review this PRD. Follow
[review](../../_shared/skills/review/SKILL.md).

- PRD. Gate 2 fresh-context review (first pass). Verdict:
  Changes needed. 0 Blockers, 2 Should-Fix, 1 Nit.
- PRD. Gate 2 fresh-context review (recheck after fixes).
  Verdict: Pass. 0 Blockers, 0 Should-Fix, 0 Nits.

### Spec

Verdict: Pass. The Gate 4 fresh-context Spec review of
`SDD/prd/005-x-persistent-auth/spec.md` found Changes
needed on the first pass (0 Blockers, 1 Should-Fix,
2 Nits). Those findings were fixed. A second independent
fresh-context re-review found 0 Blockers, 0 Should-Fix,
and 0 Nits. Verdict: Pass. The author did not review this
Spec. Follow
[review](../../_shared/skills/review/SKILL.md).

- Spec. Gate 4 fresh-context review (first pass). Verdict:
  Changes needed. 0 Blockers, 1 Should-Fix, 2 Nits.
- Spec. Gate 4 fresh-context review (recheck after fixes).
  Verdict: Pass. 0 Blockers, 0 Should-Fix, 0 Nits.

### Findings, Gate 2 PRD review

Recorded against the first-pass draft before the review
fixes. Line numbers refer to that draft.

| # | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| 1 | Should-Fix | `prd.md` and `status.md` stayed `Draft` while phase was Review the PRD; workflow is Draft→Ready when review is requested | Fixed. Both frontmatters are `Ready`; Phase prose matches |
| 2 | Should-Fix | Open question #5 dropped the shipped `AAAAAAAAAAAAAAAAAAAAA` app-only prefix gate, but Changes and REQ-XAUTH-001/002 did not make that removal normative | Fixed. Changes and `REQ-XAUTH-001` state configured = four non-empty secrets only and remove the prefix check |
| 3 | Nit | Problem omitted cutover impact: today's single OAuth 2.0 `X_ACCESS_TOKEN` becomes unconfigured copy until all four OAuth 1.0a secrets are set | Fixed. Problem states the migration gap |

### Findings, Gate 4 spec review

Recorded against the first-pass Spec draft before the
review fixes. Line numbers refer to that draft.

| # | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| 1 | Should-Fix | Traceability matrix listed Playwright `automation/blog/preview.spec.ts` for `REQ-XAUTH-001`, but signing vectors are Vitest-only; CSRF/session belong under `REQ-XAUTH-002` | Fixed. `REQ-XAUTH-001` Playwright is `none`; preview/CSRF stays on `REQ-XAUTH-002` |
| 2 | Nit | Known-vector plan required an exact `oauth_signature` without tabulating inputs or expected Base64 | Fixed. Spec embeds normative fixture inputs, base string, signing key, signature `j2Lbtv7Zrl5OHm0QCLUqFREqouI=`, and full `Authorization` header |
| 3 | Nit | Nonce prose said "unreserved set" then listed only `A-Z` `a-z` `0-9`, omitting RFC 5849 `-._~` | Fixed. Alphabet locked to alphanumeric only; "unreserved" label removed |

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
| `pnpm traceability` | local |
| `pnpm format:check` | local |
| `pnpm design:lint` | local |
| `pnpm tokens:check` | local |
| `pnpm design:drift` | local |
