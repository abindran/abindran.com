# Tasks: Main site (`abindran.com`)

## Source spec

[Spec 003 Main site](spec.md), `status: Approved` on
2026-12-20. Split from the [plan](plan.md), `status: Approved`
at Gate 6 on 2026-12-20. State and blockers live in
[status](status.md).

## Tasks

Part A, Gate 8 (Implement). Order follows plan steps A1 to A7.

- [ ] T1. `REQ-MAIN-002`, `REQ-MAIN-005`, `REQ-MAIN-007`,
  `REQ-MAIN-009`. Extend `@abindran/profile` with optional
  `role` and `email`. (A1)
- [ ] T2. `REQ-MAIN-006`, `REQ-MAIN-007`. Keystatic dual-path
  storage, Profile singleton, Projects collection. (A2)
- [ ] T3. `REQ-MAIN-003`, `REQ-MAIN-007`. Projects content
  collection and build-time asserts. (A3)
- [ ] T4. `REQ-MAIN-001` through `REQ-MAIN-005`,
  `REQ-MAIN-008`, `REQ-MAIN-009`. Homepage sections. (A4)
- [ ] T5. `REQ-MAIN-011`, `REQ-MAIN-012`. Theme toggle and
  main theme CSS. (A5)
- [ ] T6. `REQ-MAIN-010`, `REQ-MAIN-012`. SEO crawl INP on
  main. (A6)
- [ ] T7. `REQ-MAIN-006`. CMS draft persistence for Profile
  and Projects. (A7)

Part B, Gate 9 (Tests). Add tests per
[traceability](../../_shared/traceability.md).

- [ ] T8. `REQ-MAIN-001` through `REQ-MAIN-005`,
  `REQ-MAIN-012`. Home, hero, projects, latest posts,
  connect, theme, email tests. (B1)
- [ ] T9. `REQ-MAIN-006`, `REQ-MAIN-007`. CMS config, profile
  parse, and CMS Playwright coverage. (B2)
- [ ] T10. `REQ-MAIN-008` through `REQ-MAIN-011`. SEO rules,
  design values, and identity tests. (B3)
