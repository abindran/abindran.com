---
status: Approved
---

# Plan: Harness and CI

## Source spec

[Spec 001 Harness and CI](spec.md), `status: Approved` on
2026-12-18 ("Approve 001 spec"). See [status](status.md).
PRD: [PRD 001](../../prd/001-harness-and-ci/prd.md).

The owner approved this plan at Gate 6 on 2026-12-18 with
"Defaults , approved 001 plan". `status` moved from `Draft`
to `Approved` in one change after that approval. No separate
`Ready` change was made. With that approval the owner
confirmed `prettier-plugin-astro`, settled OQ-6, and
accepted the spec edits listed in [status](status.md).

This plan adds no work the spec does not require. Commands,
options, and failure rules come from the spec and are not
restated here. File paths come from the spec, except five
that the plan names: `eslint.config.mjs`,
`prettier.config.mjs`, and `.prettierignore`, which carry the
ESLint and Prettier setup from OQ-1, and
`automation/fixtures.ts` and `automation/seo/crawl.ts`, which
are helpers shared by spec files. Tools come from
[tech stack](../../project/tech-stack.md). Gates come from
[workflow](../../_shared/workflow.md). Git rules come from
[git](../../_shared/skills/git/SKILL.md).

Requirements in this feature: `REQ-HAR-001` to
`REQ-HAR-008`, `REQ-HAR-010`, `REQ-HAR-011`, and
`REQ-HAR-012`. `REQ-HAR-009` moved to `002-blog-v1`.

## Approach

### Gates and ordering

After the owner approves this plan at Gate 6, Gate 7
(Tasks) splits it into ordered tasks in `tasks.md`, each
naming a requirement ID, from the
[tasks template](../../_shared/templates/tasks.md). Gate 8
does not start before Gate 7 is done. This plan does not
write `tasks.md`.

The implementation has two parts on one branch:

- Part A, Gate 8 (Implement). Phases A1 to A7 build the
  harness in this order: workspace and apps; token codegen,
  Stylelint, and design checks; Vitest; Playwright; SEO
  gate; traceability and pre-commit hook; CI and release.
- Part B, Gate 9 (Tests). Phases B1 to B7 write the Vitest
  and Playwright tests from the
  [traceability matrix](spec.md#traceability-matrix), in the
  same order.

The workflow writes tests after the implementation, so no
Part A phase writes a test file. Each Part A phase is
checked with the pnpm commands it adds, run by hand. The
expected result is stated per phase. Several Gate 8 results
are expected failures, such as `pnpm test` with no test
files, because the tests arrive at Gate 9. Part B turns
every check green. Tests ship in the same pull request as
the implementation, per
[traceability](../../_shared/traceability.md). No pull
request opens before Gate 11.

One Playwright spec is the check itself, not a test of it,
so it is in Part A: `automation/seo/seo.spec.ts` is the SEO
gate from `REQ-HAR-010`. Its fixture site, which is not a
spec, is in Part A too, because the Playwright `webServer`
entry for port 4812 needs it before any Playwright run can start.

### Working rules

- Branch: `feature__001_harness_and_ci`, created from the
  updated `main` at the start of Gate 8. Its pull request
  title is `[FEATURE] ...`, so the first release is
  `v0.1.0`.
- One commit per phase, so each phase can be reverted on
  its own. Nothing is pushed before Gate 11.
- At the start of Gate 8, `status.md` moves to
  `Current phase: Implement`. From that point the
  traceability check treats every `REQ-HAR` heading in the
  spec as active.
- Exact versions are resolved from the registry, written
  with no `^` or `~`, and listed in the pull request. pnpm,
  Node, and Astro stay on the major lines the tech stack
  names. Every other package takes the latest release whose
  peer ranges fit those lines. No visual token value is
  written. `SDD/design/tokens/tokens.json` keeps its six
  empty groups.
- No inline or explanatory comments. TSDoc on exports only.
- Each scratch change made to check a failure is reverted in
  the same phase. `git status` shows only the phase's files
  before each commit.
- IF a step needs a tool or a direct dependency that the
  tech stack does not list, such as `@eslint/js` or
  `globals`, THEN stop and ask the owner. Do not add it.

### A1. Workspace and Astro 5 apps

Goal: a pnpm workspace with both Astro 5 apps that build,
typecheck, lint, and pass the format check.

Files:

- Create `package.json` with scripts `build`, `lint`,
  `format`, `format:check`, and root devDependencies
  `typescript`, `@astrojs/check`, `eslint`,
  `typescript-eslint`, `eslint-plugin-astro`, and
  `prettier`, and `prettier-plugin-astro`, which the owner
  confirmed at Gate 6.
- Create `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `.npmrc`,
  `.nvmrc`, `.gitignore`.
- Create `eslint.config.mjs`. It lints the spec's `lint`
  scope with the `typescript-eslint` and
  `eslint-plugin-astro` configs, and ignores every other
  path, so `eslint --max-warnings 0 .` does not fail on a
  tree that does not exist yet.
- Create `prettier.config.mjs`, with `prettier-plugin-astro`
  for `.astro` files, and `.prettierignore` that
  excludes `SDD/`, root and
  `.github` Markdown, `pnpm-lock.yaml`,
  `packages/design-tokens/generated/`, `tests/fixtures/`,
  and the build and report folders from `.gitignore`.
- Create, for `main` and `blog`: `apps/<app>/package.json`,
  `apps/<app>/astro.config.mjs`, `apps/<app>/tsconfig.json`,
  `apps/<app>/src/layouts/BaseLayout.astro`,
  `apps/<app>/src/pages/index.astro`,
  `apps/<app>/src/pages/sitemap.xml.ts`,
  `apps/<app>/src/pages/robots.txt.ts`.
- `apps/<app>/package.json` depends on `astro` on the 5.x
  line. `apps/blog/package.json` also depends on
  `@astrojs/cloudflare`.
- `index.astro` uses the OQ-5 placeholder title and
  description from the spec. Its body holds no copy beyond
  the site name, and in `apps/main` the Blog link.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm install` | Writes `pnpm-lock.yaml`. Exit `0` |
| `pnpm install --frozen-lockfile` | Exit `0`. Lockfile unchanged |
| `pnpm -r --filter "./apps/*" run typecheck` | Exit `0` with zero warnings |
| `pnpm build` | Exit `0`. `apps/main/dist/index.html`, `apps/blog/dist/index.html`, `sitemap.xml`, and `robots.txt` exist in both |
| `grep -c 'href="https://blog.abindran.com"' apps/main/dist/index.html` | `1` |
| `pnpm lint` | Exit `0` |
| `pnpm format:check` | Exit `0` |

Requirements: `REQ-HAR-001`, `REQ-HAR-007` (build, lint, app
typecheck).

Risk and rollback:

- `prettier-plugin-astro` was confirmed by the owner at
  Gate 6 on 2026-12-18. Prettier formats `.astro` files with
  it.
- `@astrojs/cloudflare` may not install on the Astro 5 line
  picked. Pick the adapter major line from its published
  peer range for Astro 5. IF none fits, stop and ask the
  owner.
- `astro check` may not resolve `@astrojs/check` from the
  root. IF it does not, stop and ask the owner before moving
  that dependency, because the spec lists it at the root.
- pnpm 10 blocks dependency build scripts. Add to
  `onlyBuiltDependencies` only what install and build need,
  and list it in the pull request.
- Rollback: revert the A1 commit.

### A2. Design tokens, Stylelint, and design checks

Goal: token codegen with a byte-for-byte check, the
Stylelint rules and in-repo plugin, the design-value scan,
the `DESIGN.md` lint wrapper, and the drift check.

Files:

- Create `tsconfig.json` (root) and add the `typecheck`
  script. They land here because `tsc` fails with no input
  files, and A2 adds the first root `.ts` files.
- Create `scripts/tokens/generate.ts`.
- Create `packages/design-tokens/package.json` and the
  generated `packages/design-tokens/generated/tokens.css`,
  `tailwind-theme.js`, and `tailwind-theme.d.ts`.
- Create `stylelint.config.mjs` and
  `scripts/stylelint/generated-custom-property.ts`.
- Create `scripts/design/check-values.ts`,
  `scripts/design/lint.ts`, `scripts/design/drift.ts`.
- Edit `package.json`: scripts `tokens:generate`,
  `tokens:check`, `lint:styles`, `lint:design-values`,
  `design:lint`, `design:drift`; devDependencies
  `stylelint`, `stylelint-declaration-strict-value`, and
  `@google/design.md`.
- Edit `apps/<app>/package.json` to depend on
  `@abindran/design-tokens` with `workspace:*`, and
  `apps/<app>/src/layouts/BaseLayout.astro` to import
  `@abindran/design-tokens/tokens.css`.
- Edit `pnpm-lock.yaml`.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm tokens:generate`, then `sha256sum packages/design-tokens/generated/*`, then the same two commands again | Both checksum lists are equal. `tokens.css` is exactly `:root {\n}\n`. The bridge has six empty keys |
| `pnpm tokens:check` after the second run | Exit `0` |
| `pnpm typecheck` | Exit `0` |
| `pnpm lint:styles` | Exit `0` with no CSS file |
| `pnpm lint:design-values` | Exit `0` |
| `pnpm design:lint` | Exit `0`. 0 errors, 0 warnings |
| `pnpm design:drift` | Exit `0` |
| Scratch `apps/main/src/styles/x.css` with `color: red`, then `pnpm lint:styles` | Non-zero. Then delete the file |
| Scratch `<style>` block in `apps/main/src/pages/index.astro`, then `pnpm lint:design-values` | Non-zero, one line `lint:design-values: <file>:<line>:<column>: <reason>`. Then revert |
| `pnpm build`, `pnpm lint`, `pnpm format:check` | Exit `0` |

Requirements: `REQ-HAR-002`, `REQ-HAR-003`, `REQ-HAR-004`,
`REQ-HAR-008` (drift check), `REQ-HAR-007` (root typecheck).

Risk and rollback:

- Stylelint loads a `.ts` plugin through Node type
  stripping. IF the pinned Node 22 or Stylelint release
  cannot load it, stop and ask the owner. Do not add a
  build step.
- Prettier would rewrite the generated bridge. The
  generated folder is in `.prettierignore` and in the
  ESLint ignores.
- `drift.ts` depends on the `lint()` export of
  `@google/design.md/linter`. Confirm that export on the
  pinned version.
- Rollback: revert the A2 commit. No token value is written,
  so nothing in `SDD/design/` changes.

### A3. Vitest with 90 percent coverage

Goal: the Vitest config and the coverage gate.

Files:

- Create `vitest.config.ts` with the spec's include,
  exclude, environment, `passWithNoTests: false`, and
  `@vitest/coverage-v8` with 90 percent thresholds over
  `scripts/**/*.ts`.
- Edit `package.json`: scripts `test`, `test:coverage`;
  devDependencies `vitest`, `@vitest/coverage-v8`.
- Edit `pnpm-lock.yaml`.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck` | Exit `0` |
| `pnpm test` | Non-zero with "No test files found". This is the expected Gate 8 result. B1 to B7 add the tests |
| `pnpm test:coverage` | Non-zero with "No test files found". This is the expected Gate 8 result, and the `unit` CI job's result until Gate 9 |

Requirements: `REQ-HAR-005`.

Risk and rollback:

- `vitest` and `@vitest/coverage-v8` MUST be the same exact
  version.
- Rollback: revert the A3 commit.

### A4. Playwright projects, static server, and screenshots

Goal: the Playwright config with `desktop-chromium`,
`iphone-webkit`, and `seo`, screenshot capture on, and the
static server for built output.

Files:

- Create `playwright.config.ts`.
- Create `scripts/serve/static.ts`.
- Create `automation/fixtures.ts` with `siteUrl(app)`. It is
  a helper, not a spec file.
- Edit `package.json`: scripts `serve:static`, `e2e`,
  `seo:test`, `seo:check`; devDependency `@playwright/test`.
- Edit `pnpm-lock.yaml`.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm exec playwright install chromium webkit` | Exit `0` |
| `pnpm typecheck` | Exit `0` |
| `pnpm serve:static --root missing --port 4810` | Non-zero, `serve:static: missing: run pnpm build first` |
| `pnpm build`, then `pnpm serve:static --root apps/main/dist --port 4810` and `curl -sI --path-as-is` on `/`, `/sitemap.xml`, `/robots.txt`, `/nope/`, `/../package.json` | `200 text/html`, `200 application/xml`, `200 text/plain`, `404`, `403` |
| `rm -rf apps/*/dist`, then `pnpm exec playwright test --list` | The config loads with no build present. No spec files exist yet, so zero tests are listed, or Playwright reports "No tests found" |
| `pnpm build`, then `pnpm e2e` | Non-zero with "No tests found". This is the expected Gate 8 result, and the `e2e` CI job's result until B1 and B4 add the specs |

Requirements: `REQ-HAR-006`.

Risk and rollback:

- `devices['iPhone 15']` MUST exist in the pinned
  Playwright version. IF it does not, stop and ask the
  owner.
- WebKit needs system packages. CI uses
  `playwright install --with-deps`.
- Rollback: revert the A4 commit.

### A5. SEO crawl gate

Goal: the SEO gate runs over both built sites and fails on
every rule in `REQ-HAR-010`.

Files:

- Create `scripts/seo/rules.ts`, with the URL rule
  normalization it needs.
- Create `automation/seo/crawl.ts`, the crawler shared with
  the B5 fixture test. It is a helper, not a spec file.
- Create `automation/seo/seo.spec.ts`, tagged
  `@REQ-HAR-010`.
- Create the fixture site `tests/fixtures/seo-site/` with
  `index.html` linking to a missing path, `sitemap.xml`
  listing a page the crawler must fetch, that page, and
  `robots.txt`.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| `pnpm seo:check` | Exit `0`. Both sites pass. `test-results/seo/seo-report.json` lists no failures |
| Scratch: set the description in `apps/blog/src/pages/index.astro` to an empty string, then `pnpm seo:check` | Non-zero. Prints `SEO_DESCRIPTION_MISSING` for the blog home page. Then revert |

Requirements: `REQ-HAR-010`, `REQ-HAR-006` (served build
output).

Risk and rollback:

- A crawl that fetches nothing could pass by mistake.
  `SEO_CRAWL_INCOMPLETE` guards it, and B5 proves it on the
  fixture site.
- Rollback: revert the A5 commit.

### A6. Traceability check and pre-commit hook

Goal: the traceability check and the hook that runs the
format check and lint before each commit.

Files:

- Create `scripts/traceability/check.ts`.
- Create `.githooks/pre-commit`, mode `0755`.
- Edit `package.json`: scripts `prepare`, `traceability`.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm install`, then `git config core.hooksPath` | `.githooks` |
| `pnpm traceability` | Non-zero. Either it reports every active requirement except `REQ-HAR-010` with no test, because only `seo.spec.ts` exists, or it fails earlier because `vitest list --json` exits non-zero with no Vitest file. Both are the expected Gate 8 result. Record which one happened |
| Scratch: write a file with a lint error, such as an unused variable in `scripts/x.ts`, run `pnpm exec prettier --write` on it so the format check passes, stage it, then `git commit -m x` | The hook exits non-zero and prints the lint output. No commit is created. Then unstage and revert |
| Stage the A6 files, then `git commit` | The hook passes and the commit is created |

Requirements: `REQ-HAR-011`, `REQ-HAR-008` (traceability
check), `REQ-HAR-005` (name rule enforcement).

Risk and rollback:

- The hook runs on every later commit on this branch. A
  red hook stops the work. Fix the cause. Do not use
  `--no-verify`.
- Rollback: revert the A6 commit, then
  `git config --unset core.hooksPath`.

### A7. GitHub Actions CI and Release

Goal: the `CI` workflow with the `ci-pass` gate, and the
owner-dispatched `Release` workflow with the Wrangler
deploy.

Files:

- Create `.github/workflows/ci.yml`.
- Create `.github/workflows/release.yml`.
- Create `scripts/release/next-version.ts` and
  `scripts/release/preflight.ts`.
- Edit `package.json`: scripts `release:next-version`,
  `release:preflight`; devDependency `wrangler`.
- Edit `pnpm-lock.yaml`.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| `env -u CLOUDFLARE_API_TOKEN pnpm release:preflight` | Non-zero, `release:preflight: deploy secrets not connected; no tag created` |
| `pnpm release:next-version --to HEAD` | `none`. This branch's first-parent subjects have no `[TYPE]` prefix, and OQ-6 skips them |
| Each step of each `ci.yml` job, run locally in order | `static`, `build`, and `seo` exit `0`, as in A1 to A5. `unit` (`pnpm test:coverage`) is non-zero with "No test files found", as in A3. `e2e` (`pnpm e2e`) is non-zero with "No tests found", as in A4. `traceability` is non-zero, as in A6. All three turn green at Gate 9 |
| For each workflow file, `grep -c 'uses:'` and `grep -cE 'uses: [^@ ]+@[0-9a-f]{40}( \|$)'` | The two counts are equal, so every action is pinned to a full commit SHA |

Requirements: `REQ-HAR-008`, `REQ-HAR-012`.

Risk and rollback:

- OQ-6 was settled by the owner at Gate 6 on 2026-12-18. A
  first-parent subject without a valid `[TYPE]` prefix is
  ignored when the bump is computed. It maps to `none`. The
  first release stays `v0.1.0`.
- Neither workflow can run before the pull request. CI first
  runs when the Gate 11 pull request opens. The release
  first runs when the owner dispatches it after merge. The
  workflow files are checked as text in B7.
- Tags are immutable. IF the deploy fails after the tag, the
  owner reruns with `tag` set. A bad deploy is rolled back
  by the owner in Cloudflare Pages or with a fix and a new
  release.
- Before merge, rollback is reverting the A7 commit.

### B1 to B7. Tests (Gate 9)

Each phase writes the files from the
[traceability matrix](spec.md#traceability-matrix) for its
requirements. Test names carry `[REQ-...]`. Playwright tests
carry `@REQ-...`.

| Phase | Matrix rows | Files |
| --- | --- | --- |
| B1 | `REQ-HAR-001`, `REQ-HAR-006` home page screenshots, `REQ-HAR-007` | `tests/workspace/workspace.test.ts`, `tests/config/astro-config.test.ts`, `tests/config/sitemap.test.ts`, `tests/config/checks.test.ts`, `automation/main/home.spec.ts`, `automation/blog/home.spec.ts` |
| B2 | `REQ-HAR-002`, `REQ-HAR-003`, `REQ-HAR-004`, `REQ-HAR-008` drift | `tests/tokens/generate.test.ts`, `tests/tokens/check.test.ts`, `tests/styles/stylelint.test.ts`, `tests/styles/design-values.test.ts`, `tests/design/lint.test.ts`, `tests/design/drift.test.ts` |
| B3 | `REQ-HAR-005` | `tests/config/vitest-config.test.ts` |
| B4 | `REQ-HAR-006` | `tests/config/playwright-config.test.ts`, `tests/serve/static.test.ts`, `automation/viewport/iphone.spec.ts` |
| B5 | `REQ-HAR-010` | `tests/seo/rules.test.ts`, `automation/seo/crawler.spec.ts` |
| B6 | `REQ-HAR-005`, `REQ-HAR-008` traceability, `REQ-HAR-011` | `tests/traceability/check.test.ts`, `tests/hooks/pre-commit.test.ts` |
| B7 | `REQ-HAR-008` CI, `REQ-HAR-012` | `tests/ci/workflow.test.ts`, `tests/release/next-version.test.ts`, `tests/release/preflight.test.ts`, `tests/release/workflow.test.ts` |

Fixture files under `tests/fixtures/` are added in the phase
that needs them.

Verify after each B phase: `pnpm test` passes for the files
written so far. After B7, every command below MUST pass:

| Command | Expected |
| --- | --- |
| `pnpm install --frozen-lockfile` | Exit `0` |
| `pnpm tokens:check`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm lint:styles`, `pnpm lint:design-values`, `pnpm design:lint`, `pnpm design:drift` | Exit `0` |
| `pnpm test:coverage` | Exit `0`. Coverage at or above 90 percent for lines, branches, functions, and statements |
| `pnpm build`, then `pnpm e2e` | Exit `0`. Both projects pass. Full-page screenshots exist under `test-results/` for each app in each viewport |
| `pnpm seo:test` | Exit `0`. The crawler fixture test asserts the exact failure list |
| `pnpm traceability` | Exit `0`. One line per active requirement with a test count of at least 1 |

Risk and rollback:

- 90 percent branch coverage of the regex-heavy scripts may
  be hard to reach. Add tests. Do not lower the threshold or
  weaken a requirement.
- Rollback: revert the failing B phase commit.

### After Gate 9

- Gate 10. Fresh-context code review, per
  [review](../../_shared/skills/review/SKILL.md). Findings go
  in [status](status.md).
- Gate 11. With the verdict Pass, open the pull request per
  [git](../../_shared/skills/git/SKILL.md). It lists the
  exact versions, `onlyBuiltDependencies`, the action SHAs,
  and the owner-only steps. `CI / ci-pass` MUST be green.
- Gate 12. Move the spec to
  `SDD/specs/001-harness-and-ci/spec.md` with
  `status: Delivered`. Commit it on
  `feature__001_harness_and_ci`, in the Gate 11 pull
  request, before the owner merges. IF the owner merges
  first, follow "Merge before cleanup" in
  [git](../../_shared/skills/git/SKILL.md). This plan does
  not edit `SDD/_shared/traceability.md`. First review
  finding 25 stays open for the owner.
- After merge, the owner dispatches `Release` for `v0.1.0`.

## Owner-only

The agent lists these in the implementation pull request and
NEVER works around them. See the spec's
[Owner-only](spec.md#owner-only) section and
[bootstrap-harness](../../_shared/skills/bootstrap-harness/SKILL.md).

- Approve this plan at Gate 6. Done on 2026-12-18:
  "Defaults , approved 001 plan".
- Confirm or decline `prettier-plugin-astro` at Gate 6.
  Confirmed on 2026-12-18.
- Acknowledge the spec edits made after the Gate 4
  approval, listed in [status](status.md). Accepted on
  2026-12-18.
- Repository settings: squash-only merge, with the pull
  request title as the squash commit message.
- Mark `CI / ci-pass` as a required status check on `main`.
- Tag protection for `v*`, with a bypass for the release
  workflow.
- Create the Cloudflare Pages projects `abindran-main` and
  `abindran-blog` as Direct Upload projects, and attach
  `abindran.com` and `blog.abindran.com` to them.
- Add the secrets `CLOUDFLARE_API_TOKEN` and
  `CLOUDFLARE_ACCOUNT_ID`, and the variables
  `CF_PAGES_PROJECT_MAIN=abindran-main` and
  `CF_PAGES_PROJECT_BLOG=abindran-blog`.
- Supply visual token values in `SDD/design/`. This feature
  ships with empty token groups.
- Review the exact versions, `onlyBuiltDependencies`, and
  the action SHAs listed in the implementation pull request.
- Decide OQ-6. Decided on 2026-12-18: subjects without a
  valid `[TYPE]` prefix are ignored.
- Confirm or change first review findings 16, 17, 22, and
  26. The plan follows the spec text until then.
- After merge, dispatch the release workflow for `v0.1.0`.

## Traceability summary

| REQ | Implemented in | Gate 8 check | Gate 9 tests | CI job |
| --- | --- | --- | --- | --- |
| `REQ-HAR-001` | A1, A2 | A1 | B1 | `unit`, `e2e` |
| `REQ-HAR-002` | A2 | A2 | B2 | `unit`, `static` |
| `REQ-HAR-003` | A2 | A2 | B2 | `unit`, `static` |
| `REQ-HAR-004` | A2 | A2 | B2 | `unit`, `static` |
| `REQ-HAR-005` | A3, A6 | A3, A6 | B3, B6 | `unit`, `traceability` |
| `REQ-HAR-006` | A4 | A4, A5 | B1, B4 | `unit`, `e2e` |
| `REQ-HAR-007` | A1, A2 | A1, A2 | B1 | `unit`, `static`, `build`, `e2e` |
| `REQ-HAR-008` | A2, A6, A7 | A2, A6, A7 | B2, B6, B7 | `unit`, `static`, `traceability` |
| `REQ-HAR-010` | A5 | A5 | B5 | `unit`, `seo` |
| `REQ-HAR-011` | A6 | A6 | B6 | `unit` |
| `REQ-HAR-012` | A7 | A7 | B7 | `unit` |

## Risks

- Exact versions are not in the stack. A version the
  registry resolves may break a pin assumption, such as the
  Node 22.18.0 type stripping floor or the Astro 5 adapter
  line. Each such case stops for the owner.
- Node 22 reaches end of life on 2027-04-30 (first review,
  finding 26). Open.
- The type stripping `ExperimentalWarning` was not verified
  on Node 22.18. The spec's `--disable-warning` flag covers
  the pnpm scripts. A tool that loads a `.ts` file itself,
  such as Stylelint, may still print it.
- The traceability check reads `Current phase:` from
  `status.md`. A wrong phase makes requirements inactive or
  active by mistake. Status updates follow the workflow.
- The release workflow is not run before merge. Its first
  run creates an immutable tag.
- OQ-6 and `prettier-plugin-astro` were settled by the
  owner at Gate 6 on 2026-12-18. Findings 16, 17, 22, and 26
  are open. The plan follows the spec text for them, which
  is not owner-confirmed.

`status` values and transitions: [workflow](../../_shared/workflow.md).
