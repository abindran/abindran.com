# Tasks: Blog v1 Wave B

## Source spec

[Spec 002 Blog v1](spec.md), `status: Approved` on
2026-12-18. Split from the [plan](plan.md), `status: Approved`
at Gate 6 on 2026-12-18 ("Merged PR #7").
State and blockers live in [status](status.md).

## Tasks

Part A, Gate 8 (Implement). Wave A is complete on `main`.

- [x] T1 through T12. Wave A feed, reading, SEO, analytics,
  newsletter, CMS, and Gate 9 tests.

Part B, Gate 8 (Implement). Order follows plan steps B1 to B3.

- [x] T13. Restore Phase B headings into `spec.md` and delete
  `phase-b.md`. (B1)
- [x] T14. `REQ-READ-008`, `REQ-DES-001`. Lazy Sandpack and
  Godbolt. (B2)
- [x] T15. `REQ-XPOST-001`, `REQ-XPOST-002`, `REQ-XPOST-003`.
  Cross-post API and preview drawer. (B3)

Part C, Gate 9 (Tests). Add tests per
[traceability](../../_shared/traceability.md).

- [x] T16. `REQ-READ-008`, `REQ-XPOST-001`, `REQ-XPOST-002`,
  `REQ-XPOST-003`. Vitest and Playwright files named in the
  traceability matrix. (B4)
