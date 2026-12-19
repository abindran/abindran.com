# Tasks: Harness and CI

## Source spec

[Spec 001 Harness and CI](spec.md), `status: Approved` on
2026-12-18. Split from the [plan](plan.md), `status: Approved`
at Gate 6 on 2026-12-18 ("Defaults , approved 001 plan").
State and blockers live in [status](status.md).

## Tasks

Part A, Gate 8 (Implement). Order follows plan phases A1 to A7.

- [x] T1. `REQ-HAR-001`. Implement the pnpm workspace: root `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `.npmrc`, `.nvmrc`, `.gitignore`. (A1)
- [x] T2. `REQ-HAR-001`. Implement `apps/main` and `apps/blog` on Astro 5 with `output: 'static'`, `trailingSlash: 'always'`, `build.format: 'directory'`, the blog's `@astrojs/cloudflare` adapter, `BaseLayout.astro`, the home placeholders, the main Blog link, `sitemap.xml.ts`, and `robots.txt.ts`. (A1)
- [x] T3. `REQ-HAR-007`. Implement `eslint.config.mjs`, `prettier.config.mjs` with `prettier-plugin-astro`, `.prettierignore`, and the `build`, `lint`, `format`, `format:check` scripts. (A1)
- [x] T4. `REQ-HAR-007`. Implement the root `tsconfig.json` and the `typecheck` script. Node types resolve transitively; see [status](status.md). (A2)
- [x] T5. `REQ-HAR-002`. Implement `scripts/tokens/generate.ts` with `--check`, the `@abindran/design-tokens` package, and its generated files. (A2)
- [x] T6. `REQ-HAR-003`. Implement `stylelint.config.mjs`, `scripts/stylelint/generated-custom-property.ts`, and `scripts/design/check-values.ts`. (A2)
- [x] T7. `REQ-HAR-004`. Implement `scripts/design/lint.ts`. (A2)
- [x] T8. `REQ-HAR-008`. Implement `scripts/design/drift.ts`. (A2)
- [x] T9. `REQ-HAR-005`. Implement `vitest.config.ts` with `@vitest/coverage-v8` at 90 percent. (A3)
- [x] T10. `REQ-HAR-006`. Implement `playwright.config.ts`, `scripts/serve/static.ts`, and `automation/fixtures.ts`. (A4)
- [x] T11. `REQ-HAR-010`. Implement `scripts/seo/rules.ts`, `automation/seo/crawl.ts`, `automation/seo/seo.spec.ts`, and `tests/fixtures/seo-site/`. (A5)
- [x] T12. `REQ-HAR-008`. Implement `scripts/traceability/check.ts`. (A6)
- [x] T13. `REQ-HAR-011`. Implement `.githooks/pre-commit`, mode `0755`, and the `prepare` script. (A6)
- [x] T14. `REQ-HAR-012`. Implement `scripts/release/next-version.ts` with the OQ-6 rule and `scripts/release/preflight.ts`. (A7)
- [x] T15. `REQ-HAR-008`. Implement `.github/workflows/ci.yml` with every action pinned to a full commit SHA. (A7)
- [x] T16. `REQ-HAR-012`. Implement `.github/workflows/release.yml`. (A7)

Part B, Gate 9 (Tests). Add tests per [traceability](../../_shared/traceability.md) and the [matrix](spec.md#traceability-matrix).

- [x] T17. `REQ-HAR-001`, `REQ-HAR-006`, `REQ-HAR-007`. Add `tests/workspace/workspace.test.ts`, `tests/config/astro-config.test.ts`, `tests/config/sitemap.test.ts`, `tests/config/checks.test.ts`, `automation/main/home.spec.ts`, `automation/blog/home.spec.ts`. (B1)
- [x] T18. `REQ-HAR-002`, `REQ-HAR-003`, `REQ-HAR-004`, `REQ-HAR-008`. Add `tests/tokens/generate.test.ts`, `tests/tokens/check.test.ts`, `tests/styles/stylelint.test.ts`, `tests/styles/design-values.test.ts`, `tests/design/lint.test.ts`, `tests/design/drift.test.ts`. (B2)
- [x] T19. `REQ-HAR-005`. Add `tests/config/vitest-config.test.ts`. (B3)
- [x] T20. `REQ-HAR-006`. Add `tests/config/playwright-config.test.ts`, `tests/serve/static.test.ts`, `automation/viewport/iphone.spec.ts`. (B4)
- [x] T21. `REQ-HAR-010`. Add `tests/seo/rules.test.ts`, `automation/seo/crawler.spec.ts`. (B5)
- [x] T22. `REQ-HAR-005`, `REQ-HAR-008`, `REQ-HAR-011`. Add `tests/traceability/check.test.ts`, `tests/hooks/pre-commit.test.ts`. (B6)
- [x] T23. `REQ-HAR-008`, `REQ-HAR-012`. Add `tests/ci/workflow.test.ts`, `tests/release/next-version.test.ts`, `tests/release/preflight.test.ts`, `tests/release/workflow.test.ts`. (B7)
- [x] T24. `REQ-HAR-008`. Run every command in the plan's after-B7 table and record the results in [status](status.md).
