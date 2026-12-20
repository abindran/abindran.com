---
status: Delivered
---

# Status

File: `SDD/specs/005-x-persistent-auth/status.md`.

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: Deliver

The [PRD](../../prd/005-x-persistent-auth/prd.md) is
`Delivered`. The [spec](spec.md) is `Delivered` in
`SDD/specs/005-x-persistent-auth/`. The owner approved the
PRD, spec, and plan at Gates 2, 4, and 6 on 2026-12-20.
Gates 7–11 Implement, Tests, code review, and Verify are
complete. PR #28
`[FEATURE] Persist X distribute auth with OAuth 1.0a`
squash-merged onto `main` at
`c3fa1cf1698adb27f793ce1b094d199531fdf69a1e10e1b12192b34e0f1f95ad`.
Gate 12 Deliver moved the spec, plan, tasks, and this
status file here from `SDD/prd/005-x-persistent-auth/` and
aligned `002` Distribution X auth prose with
`REQ-XAUTH-001` / `REQ-XAUTH-002`. The PRD stays under
`SDD/prd/` and is not edited after Deliver. Follow
[Review](#review).

## Approvals

| Date | Gate | Owner's words |
| --- | --- | --- |
| 2026-12-20 | Gate 2 | Approved |
| 2026-12-20 | Gate 4 | Approved |
| 2026-12-20 | Gate 6 | Approved |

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

### Plan

Verdict: Pass. The Gate 6 fresh-context Plan review of
`SDD/prd/005-x-persistent-auth/plan.md` found Changes
needed on the first pass (0 Blockers, 2 Should-Fix,
2 Nits). Those findings were fixed. A second independent
fresh-context re-review found 0 Blockers, 0 Should-Fix,
and 0 Nits. Verdict: Pass. The author did not review this
Plan. Follow
[review](../../_shared/skills/review/SKILL.md).

- Plan. Gate 6 fresh-context review (first pass). Verdict:
  Changes needed. 0 Blockers, 2 Should-Fix, 2 Nits.
- Plan. Gate 6 fresh-context review (recheck after fixes).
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

### Findings, Gate 6 plan review

Recorded against the first-pass Plan draft before the
review fixes. Line numbers refer to that draft.

| # | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| 1 | Should-Fix | I2 told `publishX` to take timestamp from `input.now`, but `publishX` did not receive `input`; Files omitted updating `handleDistribute`'s call and the inject-nonce/timestamp seam required for T1 | Fixed. `DistributeInput` gains optional `oauthNonce` / `oauthTimestamp`; `publishX` takes `now` + overrides; `handleDistribute` X call site passes them through |
| 2 | Should-Fix | T1 outbound known-vector case did not lock Spec companion text `Hello from Abindran Blog.` | Fixed. T1 calls exported `publishX` with that exact companion and asserts body `{ "text": "Hello from Abindran Blog." }` plus known-vector `Authorization` |
| 3 | Nit | I2 verify searched whole `distribute.ts` for ``Bearer ${``, which still matches Hashnode | Fixed. Prefix search is file-wide for `AAAAAAAAAAAAAAAAAAAAA`; Bearer check is scoped to `publishX` only |
| 4 | Nit | Signer export "name may vary" softened the create/export contract | Fixed. Exact exports `buildOAuthAuthorizationHeader` and `oauthNonce` |

### Code

Verdict: Pass. The Gate 10 fresh-context code review of
branch `feature__005_x_persistent_auth` found 0 Blockers,
0 Should-Fix, and 3 Nits. Verdict: Pass. The author did
not review this code. Follow
[review](../../_shared/skills/review/SKILL.md).

- Code. Gate 10 fresh-context review. Verdict: Pass.
  0 Blockers, 0 Should-Fix, 3 Nits.

### Findings, Gate 10 code review

| # | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| 1 | Nit | `tests/blog/distribute.test.ts` configured-gate cases cover missing / empty / whitespace across mixed keys, but not each of the four secrets for each failure mode | Accepted. Representative matrix covers every failure mode and every key at least once |
| 2 | Nit | Prefix-removed case proves the API path is taken with a whitespace-padded `AAAAAAAAAAAAAAAAAAAAA…` token, but does not assert the outbound OAuth header used the trimmed secret values | Accepted. Gate and publish path are covered; trim is locked by `publishX` + known-vector |
| 3 | Nit | `[REQ-XAUTH-002]` covers mismatched CSRF → 401; Spec also lists missing production Keystatic session → 401 (no `production: true` case in this suite) | Accepted. CSRF mismatch locks the shared `authorizeDistribute` deny path; production Keystatic session remains shipped `REQ-XPOST` coverage |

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
| Gate 10 review (fresh context) | local |
| Feature PR #28 squash-merge | CI |
| Deliver D1 | local |
| `pnpm test:coverage` | local |
| `pnpm typecheck` | local |
| `pnpm lint` | local |
| `pnpm format:check` | local |
| `pnpm tokens:check` | local |
| `pnpm design:lint` | local |
| `pnpm design:drift` | local |
| `pnpm traceability` | local |
| `pnpm build` | local |
| `pnpm e2e` | local |
