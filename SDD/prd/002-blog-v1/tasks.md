# Tasks: Blog v1 Wave A

## Source spec

[Spec 002 Blog v1](spec.md), `status: Approved` on
2026-12-18. Split from the [plan](plan.md), `status: Approved`
at Gate 6 on 2026-12-18 ("Merged PR #7").
State and blockers live in [status](status.md).

## Tasks

Part A, Gate 8 (Implement). Order follows plan steps A1 to A9.

- [x] T1. `REQ-BLOG-001`, `REQ-BLOG-004`, `REQ-DES-001`. Profile package, content schema, fixtures, and the view manifest. (A1)
- [x] T2. `REQ-BLOG-001`, `REQ-BLOG-002`, `REQ-BLOG-003`, `REQ-BLOG-004`, `REQ-READ-004`, `REQ-READ-006`, `REQ-SEO-002`, `REQ-DES-001`. Reader shell, feed, series, tags, RSS, and metadata. (A2)
- [x] T3. `REQ-READ-001`, `REQ-READ-002`, `REQ-READ-003`, `REQ-READ-007`, `REQ-DES-001`. MDX, Expressive Code, KaTeX, Mermaid, and Giscus. (A3)
- [x] T4. `REQ-READ-005`, `REQ-SEO-003`. Pagefind search. (A4)
- [x] T5. `REQ-SEO-001`, `REQ-DES-001`. Build-time OG images and the CMS icon. (A5)
- [x] T6. `REQ-SEO-001`, `REQ-SEO-002`, `REQ-SEO-003`, `REQ-HAR-006`, `REQ-HAR-008`, `REQ-HAR-010`. SEO gate, fixture crawl, and lab Core Web Vitals. (A6)
- [x] T7. `REQ-ANA-001`, `REQ-ANA-002`. D1 view counts and the hidden count slot. (A7)
- [x] T8. `REQ-NWS-001`. Resend double opt-in newsletter. (A8)
- [x] T9. `REQ-CMS-001`, `REQ-CMS-002`, `REQ-CMS-003`, `REQ-DES-001`, `REQ-HAR-006`. Keystatic editor, drafts, and one-tap publish. (A9)

Part B, Gate 9 (Tests). Add tests per [traceability](../../_shared/traceability.md).

- [x] T10. `REQ-BLOG-001` through `REQ-BLOG-004`, `REQ-READ-001` through `REQ-READ-007`, `REQ-DES-001`. Vitest files named in the traceability matrix. (A10)
- [x] T11. `REQ-SEO-001` through `REQ-SEO-003`, `REQ-ANA-001`, `REQ-ANA-002`, `REQ-NWS-001`, `REQ-CMS-001` through `REQ-CMS-003`. Vitest files for SEO, views, newsletter, and CMS. (A11)
- [x] T12. Playwright files under `automation/blog/` and `automation/seo/fixtures.spec.ts`. (A12)

Wave B is deferred until Wave A is merged. Those tasks are not active.

- [ ] T13. `REQ-READ-008`. Lazy Sandpack and Godbolt. (B2, B4)
- [ ] T14. `REQ-XPOST-001`, `REQ-XPOST-002`, `REQ-XPOST-003`. Cross-post API and preview drawer. (B3, B4)
