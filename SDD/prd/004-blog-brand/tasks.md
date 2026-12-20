# Tasks: Blog display brand (`Abindran Blog`)

## Source spec

[Spec 004 Blog brand](spec.md), `REQ-BRAND-001`.
Plan: [plan.md](plan.md).

## Tasks

- [x] T1. `REQ-BRAND-001`. Implement application display
      strings (plan I1): homepage title / `h1` /
      `WebSite` name, fallback description, RSS channel
      and autodiscovery titles, Keystatic brand, CMS
      manifest `name`, newsletter confirmation body, OG
      generator site-host badge and homepage title, and
      cms-icon generator title.
- [x] T2. `REQ-BRAND-001`. Regenerate `cms-icon.png` and
      blog OG PNGs via `pnpm build` (plan I2).
- [ ] T3. `REQ-BRAND-001`. Add and update Gate 9 tests
      (plan T1): `tests/blog/brand.test.ts`, home /
      identity / newsletter Playwright specs, and existing
      Vitest locks for manifest and OG strings.
- [ ] T4. `REQ-BRAND-001`. Deliver SDD alignment (plan D1):
      update `001` / `002` display strings, move Spec /
      Plan / Tasks / status to `SDD/specs/004-blog-brand/`,
      set feature `status` to `Delivered`.
