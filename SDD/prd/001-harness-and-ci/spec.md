---
status: Approved
---

# Spec: Harness and CI

This file is approved proposed behavior. It is not shipped
behavior. The owner approved it at Gate 4 on 2026-12-18 with
"Approve 001 spec". The owner reviewed it at Gate 4 while
it was `Draft`. `status` moved from `Draft` to `Approved` in
one commit after that approval. No separate `Ready` commit
was made. The approval is quoted in [status](status.md).
Edits made after the approval are listed there. The owner
accepted them at Gate 6 on 2026-12-18 with "Defaults ,
approved 001 plan". It lives next to its PRD
because the owner asked for the Gate 3 spec here, and on
2026-12-18 the owner kept specs in `SDD/prd/` until Deliver.
At Deliver it moves to `SDD/specs/001-harness-and-ci/spec.md`
and describes shipped behavior only. Follow
[workflow](../../_shared/workflow.md).

No shipped spec exists yet. `SDD/specs/` is empty.

## Source PRD

[PRD 001 Harness and CI](prd.md), `status: Approved` on
2026-12-18. See [status](status.md).

Tools come from [tech stack](../../project/tech-stack.md).
Principles come from
[constitution](../../project/constitution.md). Design values
come from [design source](../../design/README.md). This spec
does not restate them.

## Conventions

- Every dependency in every `package.json` uses an exact
  version. NEVER `^` or `~`. The one exception is a
  dependency on a workspace package, which uses
  `workspace:*`. `.npmrc` sets `save-exact=true` and
  `engine-strict=true`.
- Exact versions are resolved at implementation to the
  current release on the major line the owner named, and are
  listed in the implementation pull request for owner review.
  See [Open questions](#open-questions).
- Harness scripts are TypeScript (`.ts`) run directly by
  Node 22 with type stripping. They use erasable syntax only
  and import local files with the `.ts` extension.
- Every pnpm script and Playwright `webServer` command that
  runs a harness script runs it as
  `node --disable-warning=ExperimentalWarning <script>`.
  The flag exists on Node 22. It keeps a type-stripping
  `ExperimentalWarning`, if the pinned Node 22 release prints
  one, off stderr.
- Each harness script keeps its logic in exported functions
  with TSDoc. The CLI entry only parses arguments, calls
  those functions, and sets the exit code. Vitest imports
  the functions and tests them in the same process, so
  coverage counts them. A test that runs a script as a child
  process does not add coverage.
- No inline or explanatory comments in any file this spec
  creates. TSDoc on exports only. See
  [AI root](../../AI_ROOT.md).
- Every command below runs from the repository root.
- A failing check exits with a non-zero code and writes one
  line per failure to stderr in the form
  `<check>: <location>: <reason>`, or `<check>: <reason>`
  when no file or URL applies. `<check>` is the pnpm script
  name. `<location>` is a file path, `<file>:<line>:<column>`
  when the check knows the position, or a URL. A passing
  check exits `0`.
- Exceptions: Stylelint, the OQ-1 linter and formatter,
  `tsc`, `astro check`, Vitest, and Playwright keep their own
  output. The SEO check is a Playwright test. It prints its
  failures in the form in REQ-HAR-010, sorted by failure
  code. The pre-commit hook prints the failing command's
  output, then its hint line from REQ-HAR-011.

## Layout

| Path | Purpose | REQ |
| --- | --- | --- |
| `package.json` | Root workspace, private, `type: module`, `packageManager: pnpm@<exact>`, `engines.node`, pnpm scripts | `REQ-HAR-001` |
| `pnpm-workspace.yaml` | Packages `apps/*` and `packages/*` | `REQ-HAR-001` |
| `pnpm-lock.yaml` | Committed lockfile | `REQ-HAR-001` |
| `.npmrc` | `save-exact=true`, `engine-strict=true` | `REQ-HAR-001` |
| `.nvmrc` | `22` | `REQ-HAR-001` |
| `.gitignore` | `node_modules/`, `apps/*/dist/`, `apps/*/.astro/`, `coverage/`, `test-results/`, `playwright-report/` | `REQ-HAR-001` |
| `apps/main/` | Astro 5, `output: 'static'`, `site: 'https://abindran.com'` | `REQ-HAR-001` |
| `apps/blog/` | Astro 5, `output: 'static'`, `@astrojs/cloudflare` adapter, `site: 'https://blog.abindran.com'` | `REQ-HAR-001` |
| `packages/design-tokens/` | Workspace package `@abindran/design-tokens` that exports the generated files | `REQ-HAR-002` |
| `packages/design-tokens/generated/` | Generated `tokens.css`, `tailwind-theme.js`, `tailwind-theme.d.ts`. Committed. NEVER hand-edited | `REQ-HAR-002` |
| `scripts/tokens/` | Token codegen | `REQ-HAR-002` |
| `scripts/stylelint/` | In-repo Stylelint plugin for generated custom properties | `REQ-HAR-003` |
| `scripts/design/` | Design-value scan, `DESIGN.md` lint wrapper, drift check | `REQ-HAR-003`, `REQ-HAR-004`, `REQ-HAR-008` |
| `scripts/serve/` | Static file server for built output | `REQ-HAR-006`, `REQ-HAR-010` |
| `scripts/seo/` | SEO rule functions | `REQ-HAR-010` |
| `scripts/traceability/` | Traceability check | `REQ-HAR-005`, `REQ-HAR-008` |
| `scripts/release/` | Version computation and release preflight | `REQ-HAR-012` |
| `tests/` | Vitest tests, `*.test.ts` | `REQ-HAR-005` |
| `tests/fixtures/` | Test inputs. Not tests | `REQ-HAR-005` |
| `automation/` | Playwright tests, `*.spec.ts` | `REQ-HAR-006` |
| `automation/seo/` | SEO check | `REQ-HAR-010` |
| `tsconfig.json` | Strict TypeScript for `scripts/`, `tests/`, `automation/`, root config files | `REQ-HAR-007` |
| `vitest.config.ts` | Vitest config | `REQ-HAR-005` |
| `playwright.config.ts` | Playwright config | `REQ-HAR-006` |
| `stylelint.config.mjs` | Stylelint config | `REQ-HAR-003` |
| Linter and formatter config | ESLint and Prettier config. See OQ-1 | `REQ-HAR-007`, `REQ-HAR-011` |
| `.githooks/pre-commit` | Pre-commit hook | `REQ-HAR-011` |
| `.github/workflows/ci.yml` | Pull request CI | `REQ-HAR-008` |
| `.github/workflows/release.yml` | Owner-dispatched release and deploy | `REQ-HAR-012` |

### Apps

Each app has this shape:

| Path | Content |
| --- | --- |
| `apps/<app>/package.json` | Name `@abindran/main` or `@abindran/blog`. Scripts `dev` (`astro dev`), `build` (`astro build`), `typecheck` (`astro check --minimumFailingSeverity warning`). Depends on `@abindran/design-tokens` with `workspace:*` |
| `apps/<app>/astro.config.mjs` | `site`, `output: 'static'`, `trailingSlash: 'always'`, `build: { format: 'directory' }`, and for the blog only `adapter: cloudflare()` |
| `apps/<app>/tsconfig.json` | Extends `astro/tsconfigs/strictest` |
| `apps/<app>/src/layouts/BaseLayout.astro` | Required props `title: string` and `description: string`. Renders `<html lang="en">`, one `<title>`, one `<meta name="description">`, one `<link rel="canonical">` built as `new URL(<page path>, Astro.site)`, where `<page path>` is `Astro.url.pathname` under the [URL rule](#url-rule), and imports `@abindran/design-tokens/tokens.css` |
| `apps/<app>/src/pages/index.astro` | Home placeholder that uses `BaseLayout`. In `apps/main` it renders a `<nav>` with `<a href="https://blog.abindran.com">Blog</a>` |
| `apps/<app>/src/pages/sitemap.xml.ts` | Static `GET` endpoint. Lists every page from `import.meta.glob('./**/*.astro')`, as `<loc>` under `Astro.site`. It excludes `404.astro`, any path with `[`, and any path with a file or folder name that starts with `_`, because Astro does not route those. The file-to-path mapping is in the [URL rule](#url-rule) |
| `apps/<app>/src/pages/robots.txt.ts` | Static `GET` endpoint. Body `User-agent: *`, `Allow: /`, and `Sitemap: <site>/sitemap.xml`, one per line, LF, trailing newline |
| `apps/<app>/src/styles/` | Plain `.css` files only. No `<style>` blocks in `.astro` |

No route in feature 001 sets `prerender = false`. The blog's
request-time routes arrive in `002-blog-v1`. The placeholder
pages carry no visual design. The home page title and
description strings are placeholders from OQ-5:

| App | `title` | `description` |
| --- | --- | --- |
| `apps/main` | `abindran.com` | `abindran.com home page.` |
| `apps/blog` | `blog.abindran.com` | `blog.abindran.com home page.` |

`002-blog-v1` replaces them.

Every page in feature 001 is an `.astro` file with no
dynamic segment. Note for `002-blog-v1`: dynamic `[param]`
routes and any `.md` or `.mdx` pages are not in the sitemap
glob. That feature MUST add them to `sitemap.xml`, or the
SEO rule "a crawled page missing from the sitemap" fails.

Tailwind is not installed in the apps in feature 001. The
generated bridge follows the Tailwind v3 JavaScript `theme`
shape, with the keys `colors`, `fontFamily`, `spacing`,
`borderRadius`, `screens`, and `zIndex`. Tailwind v4 reads
its theme from CSS `@theme`. Whether the bridge fits as is
depends on the Tailwind major line the owner names when
Tailwind is wired. `tokens.css` does not depend on Tailwind.
See [Out of scope](#out-of-scope).

### URL rule

One rule gives the page path. The canonical, the sitemap
`<loc>`, the crawler in REQ-HAR-010, and the static server
in REQ-HAR-006 all use it.

- Both apps set `trailingSlash: 'always'` and
  `build.format: 'directory'`. Every page builds to
  `<path>/index.html`, except `404.astro`, which builds to
  `404.html`.
- File to path: `src/pages/index.astro` is `/`;
  `src/pages/<a>/index.astro` and `src/pages/<a>.astro` are
  both `/<a>/`. Nested folders follow the same rule.
- Normalize a URL to a page path: drop the query and the
  fragment, drop a final `index.html`, then append `/` when
  the path does not end in `/` and its last segment has no
  `.`. Paths are compared as exact strings after that.
- A page URL is the production origin plus its page path.
  The canonical and the sitemap `<loc>` MUST equal that URL.
- `/x/` serves `x/index.html`. `/x` with no file `x` and an
  existing `x/index.html` answers `308` with
  `Location: /x/`, the same as Cloudflare Pages.

## Commands

Root `package.json` scripts. Each one is the only entry
point for its check, locally and in CI.

| Script | Command | REQ |
| --- | --- | --- |
| `prepare` | `git config core.hooksPath .githooks` | `REQ-HAR-011` |
| `tokens:generate` | `node --disable-warning=ExperimentalWarning scripts/tokens/generate.ts` | `REQ-HAR-002` |
| `tokens:check` | `node --disable-warning=ExperimentalWarning scripts/tokens/generate.ts --check` | `REQ-HAR-002` |
| `typecheck` | `tsc -p tsconfig.json && pnpm -r --filter "./apps/*" run typecheck` | `REQ-HAR-007` |
| `lint` | ESLint over `scripts`, `tests`, `automation`, `apps/*/src`, root config files, with `--max-warnings 0`. See OQ-1 | `REQ-HAR-007` |
| `format` | Prettier, write mode. See OQ-1 | `REQ-HAR-011` |
| `format:check` | Prettier, check mode. See OQ-1 | `REQ-HAR-011` |
| `lint:styles` | `stylelint "apps/*/src/**/*.css" "packages/*/src/**/*.css" --max-warnings 0 --allow-empty-input` | `REQ-HAR-003` |
| `lint:design-values` | `node --disable-warning=ExperimentalWarning scripts/design/check-values.ts` | `REQ-HAR-003` |
| `design:lint` | `node --disable-warning=ExperimentalWarning scripts/design/lint.ts` | `REQ-HAR-004` |
| `design:drift` | `node --disable-warning=ExperimentalWarning scripts/design/drift.ts` | `REQ-HAR-008` |
| `test` | `vitest run` | `REQ-HAR-005` |
| `test:coverage` | `vitest run --coverage` | `REQ-HAR-005` |
| `build` | `pnpm -r --filter "./apps/*" run build` | `REQ-HAR-007` |
| `serve:static` | `node --disable-warning=ExperimentalWarning scripts/serve/static.ts` | `REQ-HAR-006` |
| `e2e` | `playwright test --project=desktop-chromium --project=iphone-webkit` | `REQ-HAR-006` |
| `seo:test` | `playwright test --project=seo` | `REQ-HAR-010` |
| `seo:check` | `pnpm build && pnpm seo:test` | `REQ-HAR-010` |
| `traceability` | `node --disable-warning=ExperimentalWarning scripts/traceability/check.ts` | `REQ-HAR-008` |
| `release:next-version` | `node --disable-warning=ExperimentalWarning scripts/release/next-version.ts` | `REQ-HAR-012` |
| `release:preflight` | `node --disable-warning=ExperimentalWarning scripts/release/preflight.ts` | `REQ-HAR-012` |

`lint:styles` passes `--allow-empty-input`, so it exits `0`
when no CSS file exists yet. The placeholder pages have no
styles, git keeps no empty `src/styles/` folder, and
`packages/*/src` does not exist in feature 001.

Root devDependencies: `typescript`, `vitest`,
`@playwright/test`, `stylelint`,
`stylelint-declaration-strict-value`, `@google/design.md`,
`wrangler`, `@astrojs/check` from OQ-3, `eslint`,
`typescript-eslint`, `eslint-plugin-astro`, `prettier`, and
`prettier-plugin-astro` from OQ-1, and
`@vitest/coverage-v8` from OQ-2. App dependencies: `astro` on the 5.x line, and
for the blog `@astrojs/cloudflare` on the Astro 5 compatible
line from OQ-3.

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).
Each requirement repeats the PRD text, with the `Changes`
section applied, then gives the technical specification.

### REQ-HAR-001

The system shall be a monorepo workspace that contains
`apps/main` and `apps/blog`. `apps/main` shall serve
`abindran.com` and shall include a Blog navigation link to
`https://blog.abindran.com`. `apps/blog` shall serve
`blog.abindran.com`.

- Given a clean checkout of this feature
- When the workspace is installed from the lockfile
- Then `apps/main` and `apps/blog` both exist, and the main
  app shows a Blog link to `https://blog.abindran.com`

Specification:

- `pnpm install --frozen-lockfile` succeeds on Node 22 and
  fails if `pnpm-lock.yaml` does not match the manifests.
- `pnpm-workspace.yaml` lists exactly `apps/*` and
  `packages/*` under `packages`. It also holds
  `onlyBuiltDependencies`, because pnpm 10 blocks dependency
  build scripts by default. That list names only the
  dependencies whose install scripts the install, build, or
  tests need. It is resolved at implementation and listed in
  the implementation pull request for owner review. No other
  key is set.
- Root `package.json`: `private: true`, `type: module`,
  `packageManager` set to an exact `pnpm@MAJOR.MINOR.PATCH`,
  `engines.node` restricted to the 22 line at or above the
  floor in OQ-3.
- `.nvmrc` holds `22`.
- Fails when: an app directory or its `package.json` is
  missing; a dependency is not an exact version and is not a
  `workspace:*` dependency on a workspace package; the main
  home page has no `a[href="https://blog.abindran.com"]`
  with the text `Blog` inside `nav`.

### REQ-HAR-002

WHEN `SDD/design/tokens/tokens.json` is present, the system
shall generate CSS custom properties and a Tailwind theme
bridge with a Node script that uses only Node built-ins.
The system shall write the same bytes on a second run with
the same input. IF a required top-level key is missing, THEN
the system shall fail that check. The required keys are
`color`, `fontFamily`, `spacing`, `radius`, `breakpoint`,
and `zIndex`. An empty object is a valid leaf until the
owner supplies values.

- Given `tokens.json` whose six required keys are empty
  objects
- When the codegen script runs twice
- Then both runs write the same CSS custom properties and
  the same Tailwind bridge, and the script imports only
  Node built-ins

- Given a token file that omits `zIndex`
- When the codegen script runs
- Then the check fails

Specification:

- Script: `scripts/tokens/generate.ts`. Every import
  specifier in `scripts/tokens/` starts with `node:` or is a
  relative path inside `scripts/tokens/`.
- CLI: `node scripts/tokens/generate.ts [--input <path>]
  [--out-dir <path>] [--check]`. Defaults:
  `--input SDD/design/tokens/tokens.json`,
  `--out-dir packages/design-tokens/generated`.
- Outputs, all UTF-8, LF line endings, one trailing newline,
  no timestamp, no header:

  | File | Content |
  | --- | --- |
  | `tokens.css` | One `:root` rule with one custom property per token |
  | `tailwind-theme.js` | `export const theme = <JSON>;` where `<JSON>` is `JSON.stringify(theme, null, 2)` |
  | `tailwind-theme.d.ts` | Static type declaration for `theme`, with TSDoc on the export |

- Naming. A token path is the group key plus its nested
  keys. Each nested key segment is converted from camelCase
  to kebab-case and joined with `-`. Group prefixes:

  | `tokens.json` key | Custom property prefix | Bridge key | Bridge value |
  | --- | --- | --- | --- |
  | `color` | `--color-` | `colors` | `var(--color-<name>)` |
  | `fontFamily` | `--font-family-` | `fontFamily` | `var(--font-family-<name>)` |
  | `spacing` | `--spacing-` | `spacing` | `var(--spacing-<name>)` |
  | `radius` | `--radius-` | `borderRadius` | `var(--radius-<name>)` |
  | `breakpoint` | `--breakpoint-` | `screens` | the literal leaf value, because a media query cannot read a custom property |
  | `zIndex` | `--z-index-` | `zIndex` | `var(--z-index-<name>)` |

- Order. Bridge keys in the table order. Tokens inside a
  group sorted by name in code-point order. Custom
  properties sorted by group in the table order, then by
  name.
- Empty input. With six empty groups, `tokens.css` is
  exactly `:root {\n}\n`, and the bridge has the six keys,
  each `{}`.
- Groups and leaves. A nested value that is an object is a
  grouping node. Its keys add path segments. A non-empty
  string is a leaf and gives one token. An empty object
  nested inside a group is allowed as a grouping node and
  gives no token. An empty group is valid and gives no
  token.
- `--check` builds the outputs in memory, compares them with
  the files on disk, writes nothing, and fails on any byte
  difference, naming each differing file.
- Fails when: the input file is missing or is not valid JSON;
  the root is not an object; a required key is missing; a
  top-level key is not one of the six; a group value is not
  an object; a nested value is neither an object nor a
  non-empty string; a leaf
  contains `;`, `{`, `}`, or a line break; a key segment does
  not match `^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$`; two token
  paths produce the same custom property name; `--check`
  finds a difference.
- `packages/design-tokens/package.json` exports
  `./tokens.css`, and `./tailwind-theme` with types.

### REQ-HAR-003

The system shall fail Stylelint `declaration-strict-value`
when `color`, `background-color`, `font-family`, or
`z-index` is not a custom property from the generated file.
IF application or style code outside that generated file
hard-codes a spacing, radius, or breakpoint value, THEN the
system shall fail the check. Follow
[design source](../../design/README.md).

- Given a style declaration that sets `color` to a literal
- When Stylelint runs
- Then the check fails

- Given a style declaration that sets `color` to a custom
  property from the generated file
- When Stylelint runs
- Then that declaration passes

- Given a style declaration that sets `padding` to `16px`
- When Stylelint runs
- Then the check fails

- Given an `.astro` file with a `<style>` block
- When `pnpm lint:design-values` runs
- Then the check fails

Specification, `stylelint.config.mjs`:

- `ignoreFiles`: `packages/design-tokens/generated/**`,
  `**/dist/**`.
- Plugin `stylelint-declaration-strict-value`, rule
  `scale-unlimited/declaration-strict-value`, severity
  `error`, `disableFix: true`, `expandShorthand: true`,
  `ignoreVariables: true`, `ignoreFunctions: false`. A
  function value such as `rgb()`, `calc()`, or
  `color-mix()` fails. A `var()` passes this rule and is
  checked by the in-repo plugin below. The allowed keywords
  per property go in the `ignoreValues` option. Properties:

  | Group | Properties | Allowed keywords (`ignoreValues`) |
  | --- | --- | --- |
  | Color | `color`, `background-color` | `inherit`, `initial`, `unset`, `revert`, `revert-layer`, `currentColor`, `transparent` |
  | Font | `font-family` | `inherit`, `initial`, `unset`, `revert`, `revert-layer` |
  | Layer | `z-index` | `auto`, `inherit`, `initial`, `unset`, `revert`, `revert-layer` |
  | Spacing | `/^(margin\|padding\|inset\|scroll-margin\|scroll-padding)(-.+)?$/`, `/^(gap\|row-gap\|column-gap\|top\|right\|bottom\|left)$/` | `0`, `auto`, `inherit`, `initial`, `unset`, `revert`, `revert-layer` |
  | Radius | `/^border(-.+)?-radius$/` | `0`, `inherit`, `initial`, `unset`, `revert`, `revert-layer` |

- In-repo plugin `abindran/generated-custom-property` at
  `scripts/stylelint/generated-custom-property.ts`, severity
  `error`. Option `tokensFile`, default
  `packages/design-tokens/generated/tokens.css`. Tests pass a
  fixture path. The plugin does two checks:
  - Usage. For each property in the table above, every
    `var(--name)` MUST name a custom property declared in
    `tokensFile` with that group's prefix from REQ-HAR-002.
    A `var()` with a fallback fails. While the token groups
    are empty, any `var()` in those properties fails,
    because no value exists yet.
  - Declaration. A declaration whose property is a custom
    property starting with `--color-`, `--font-family-`,
    `--spacing-`, `--radius-`, `--breakpoint-`, or
    `--z-index-` fails. Only declared names are checked. A
    `var()` reference is never a declaration, so this check
    never rejects `var()` usage. The generated file is in
    `ignoreFiles`, so its declarations are not linted.
- Built-in rule `media-feature-name-disallowed-list` with
  `/^(min-|max-)?(device-)?width$/`. A breakpoint enters code
  only through the generated theme `screens` key.
- The built-in `custom-property-pattern` rule is not used,
  because it also checks `var()` usage.

Specification, `scripts/design/check-values.ts` (Node
built-ins only). It scans `apps/*/src/**/*.{astro,ts,tsx,js,mjs,html,md,mdx}`
and fails on:

- a `<style` element in any scanned file;
- a `style=` or `style:` attribute in markup;
- inline style set from script: `.style.`, `.style[`, or
  `.style =` on any value, or `setAttribute` with the name
  `style`, matched by
  `/\.style\s*(\.(?!css\b)|\[|=(?!=))|\.setAttribute\(\s*["']style["']/`,
  where a backtick also counts as a quote. A file name such
  as `x.style.css` does not match;
- a Tailwind arbitrary value for spacing, radius, or a
  breakpoint, matched by
  `/(^|[\s"':])-?(scroll-)?(m|p)[trblxyse]?-\[|(^|[\s"':])(gap(-[xy])?|space-[xy]|inset(-[xy])?|top|right|bottom|left|rounded(-[a-z]+)*)-\[|(^|[\s"'])(min|max)-\[/`,
  where a backtick also counts as a leading delimiter. The
  optional `scroll-` covers `scroll-m-[` and `scroll-p-[`,
  the same properties Stylelint covers;
- a literal width media query in script or markup, such as
  `matchMedia('(min-width: 640px)')`, matched by
  `/\(\s*(min-|max-)?(device-)?width\s*:\s*[\d.]/`. A query
  built from the generated theme `screens` value, such as
  `` `(min-width: ${theme.screens.md})` ``, passes.

Markdown code. In `.md` and `.mdx` files the scan skips
fenced code blocks and inline code spans before matching,
so a post can show `<style>`, `style=`, or `p-[16px]` as an
example. A fenced block opens with a line of three or more
backticks or tildes and closes with a line of the same
character at least as long. An inline code span is a
backtick run and the next backtick run of the same length on
the same line. Skipped text is replaced with spaces, so line
and column numbers stay correct. The scan does not skip
indented code blocks. MDX does not support them, and in
`.md` files authors use fences.

Known limits, left to code review: a value set through a
style object in a framework component, a CSS-in-JS string,
and a breakpoint number compared in script, such as
`window.innerWidth > 640`.

Each failure is one line,
`lint:design-values: <file>:<line>:<column>: <reason>`,
following [Conventions](#conventions).

### REQ-HAR-004

WHEN the design check runs, the system shall lint
`SDD/design/DESIGN.md` with `@google/design.md lint` and
shall fail when that lint reports an error.

- Given the current `SDD/design/DESIGN.md`
- When `@google/design.md lint` runs on that file
- Then the command reports zero errors

Specification:

- `scripts/design/lint.ts` runs
  `designmd lint --format json SDD/design/DESIGN.md` from the
  installed `@google/design.md` and reads `summary`.
- Fails when: the command cannot run; its output is not JSON;
  `summary.errors > 0`; `summary.warnings > 0`. Warnings fail
  because lint is zero-warning in the
  [constitution](../../project/constitution.md).
- `info` findings, such as `declared-omission`, pass.
- On 2026-12-18, version 0.5.0 reported 0 errors, 0
  warnings, and 6 infos for the current file.

### REQ-HAR-005

The system shall run Vitest for the tests under `tests/`.
Each of those test names shall include `[REQ-...]` for the
requirement it covers. Follow
[traceability](../../_shared/traceability.md).

- Given the Vitest suite for this feature
- When Vitest runs
- Then it runs tests under `tests/`, and each test name
  includes a `[REQ-...]` id

Specification, `vitest.config.ts`:

- `test.include`: `['tests/**/*.test.ts']`. `test.exclude`
  adds `tests/fixtures/**`.
- `test.environment`: `node`. `test.passWithNoTests`: `false`.
- Coverage: `include: ['scripts/**/*.ts']`, reporters
  `text` and `lcov`, directory `coverage/`. Provider
  `@vitest/coverage-v8`. Thresholds 90 percent for lines,
  branches, functions, and statements. See OQ-2. Below the
  threshold, the run fails.
- Every harness script under `scripts/` has a Vitest test
  file. See the [matrix](#traceability-matrix).
- Coverage is measured in process. Tests import the exported
  functions from `scripts/` as in
  [Conventions](#conventions). V8 coverage does not count
  scripts run as child processes, so the threshold is
  reached through those imports.
- The traceability check in REQ-HAR-008 enforces the
  `[REQ-...]` name rule.

### REQ-HAR-006

The system shall run Playwright tests under `automation/`.
Each of those tests shall carry `@REQ-...`. The system shall
capture screenshots for visual QA and shall keep them as
artifacts. The system shall cover mobile viewports. That
coverage shall include a mobile Safari / iOS viewport
project that uses WebKit and an iPhone viewport, so the
iPhone authoring rule in
[constitution](../../project/constitution.md) and
[tech stack](../../project/tech-stack.md) can be tested
from the harness.
Follow [traceability](../../_shared/traceability.md).

- Given a Playwright test under `automation/` tagged
  `@REQ-HAR-006`
- When Playwright runs
- Then the test runs, and the run stores a screenshot
  artifact for visual QA

- Given the mobile Safari project
- When Playwright runs that project
- Then the browser is WebKit and the viewport is an iPhone
  viewport

Specification, `playwright.config.ts`:

- `testDir: 'automation'`, `forbidOnly: !!process.env.CI`,
  `retries: 0`, `fullyParallel: true`.
- `outputDir: 'test-results'`. Reporters `list` and `html`
  with `outputFolder: 'playwright-report'`, `open: 'never'`.
- `use`: `screenshot: 'on'`, `trace: 'retain-on-failure'`.
- Projects:

  | Name | Device descriptor | Browser | `testMatch` |
  | --- | --- | --- | --- |
  | `desktop-chromium` | `devices['Desktop Chrome']` | Chromium | `automation/main/**/*.spec.ts`, `automation/blog/**/*.spec.ts` |
  | `iphone-webkit` | `devices['iPhone 15']` | WebKit | `automation/main/**/*.spec.ts`, `automation/blog/**/*.spec.ts`, `automation/viewport/**/*.spec.ts` |
  | `seo` | `devices['Desktop Chrome']` | Chromium | `automation/seo/**/*.spec.ts` |

  Playwright matches `testMatch` against the absolute path
  and prefixes a relative glob with `**/`. The
  `automation/` prefix and the `.spec.ts` suffix keep
  helper files and other trees out.

- `webServer`: two entries that serve built output with
  `node --disable-warning=ExperimentalWarning
  scripts/serve/static.ts` on `127.0.0.1`: `apps/main/dist`
  on port 4810 and `apps/blog/dist` on port 4811. A third
  entry serves the SEO fixture site `tests/fixtures/seo-site/`
  on port 4812 for REQ-HAR-010. These ports are outside
  Astro's default dev and preview port 4321 and the ports
  Astro tries next, so a running `astro dev` is never reused
  by mistake. `reuseExistingServer: !process.env.CI`.
- Missing build. The missing-`dist` check lives in the
  `webServer` command, not in `playwright.config.ts`.
  `static.ts` exits non-zero with
  `serve:static: <root>: run pnpm build first` when `--root`
  does not exist. The config does no file system check when
  it loads, so `playwright test --list`, which starts no
  `webServer`, works without a build.
- A fixture `siteUrl(app)` maps `main` and `blog` to those
  local origins.
- Visual QA: each home page test saves a full-page
  screenshot with `page.screenshot({ fullPage: true, path:
  testInfo.outputPath('<app>-home.png') })` and attaches it.
  Screenshots are kept under `test-results/` and in
  `playwright-report/`.
- `automation/viewport/iphone.spec.ts` asserts the browser
  name is `webkit`, and that the page viewport, `isMobile`,
  and `hasTouch` equal `devices['iPhone 15']`. It reads the
  descriptor. It does not hard-code sizes.

Specification, `scripts/serve/static.ts` (Node built-ins
only):

- CLI: `--root <dir> --port <n> [--host 127.0.0.1]`. Exits
  non-zero before it listens when `--root` does not exist,
  with the line above.
- Serves `GET` and `HEAD`. Follows the [URL rule](#url-rule).
  Path `/x/` serves `x/index.html`. Path `/x` serves the file
  `x` when it exists. Otherwise, when `x/index.html` exists,
  it answers `308` with `Location: /x/` and the query kept.
  It never serves `x.html` for `/x`.
- Unknown path: status 404, body of `404.html` when present.
- Rejects a path that resolves outside `--root` with 403.
  Never serves `_worker.js/`.
- Content types: `.html` `text/html; charset=utf-8`, `.xml`
  `application/xml; charset=utf-8`, `.txt`
  `text/plain; charset=utf-8`, `.css`, `.js`, `.json`,
  `.svg`, `.png`, `.ico`, `.webmanifest`, otherwise
  `application/octet-stream`.

### REQ-HAR-007

The system shall typecheck with TypeScript, shall fail lint
on any warning, and shall build `apps/main` and `apps/blog`.

- Given the workspace
- When the TypeScript check runs
- Then a type error fails the check and a clean tree passes

- Given the workspace
- When lint runs
- Then any warning fails the check

- Given the workspace
- When the build runs
- Then `apps/main` and `apps/blog` both build

Specification:

- Root `tsconfig.json`: `strict: true`,
  `noUncheckedIndexedAccess: true`,
  `exactOptionalPropertyTypes: true`, `noEmit: true`,
  `module: 'NodeNext'`, `moduleResolution: 'NodeNext'`,
  `target: 'ES2023'`, `allowImportingTsExtensions: true`,
  `erasableSyntaxOnly: true`, `verbatimModuleSyntax: true`.
  `include`: `scripts`, `tests`, `automation`, and the root
  `*.config.ts` files.
- Apps extend `astro/tsconfigs/strictest` and are checked by
  `astro check --minimumFailingSeverity warning`, so a
  warning exits non-zero.
- `pnpm typecheck` fails on any TypeScript or `astro check`
  error or warning.
- `pnpm lint` fails on any error or warning. The tool is
  ESLint. See OQ-1.
- `pnpm build` writes `apps/main/dist/index.html` and
  `apps/blog/dist/index.html`. It fails when either app fails
  to build.

### REQ-HAR-008

WHEN a pull request is opened or updated, the system shall
run GitHub Actions for install, the TypeScript check, lint,
Stylelint, `@google/design.md lint`, the token codegen check,
the design drift check, Vitest, Playwright (including the
desktop project, the mobile Safari / iOS viewport, and
screenshot capture), the build, the SEO check from
`REQ-HAR-010`, and the traceability check. IF one of those
checks fails, THEN the pull request check shall fail.

- Given a pull request whose Playwright iOS project fails
- When GitHub Actions finishes
- Then the pull request check fails

- Given a pull request where every check in this requirement
  passes
- When GitHub Actions finishes
- Then the pull request check passes

- Given `tokens.json` with six empty groups and `DESIGN.md`
  with no token values
- When the design drift check runs
- Then the check passes

- Given `tokens.json` with a `color` token that `DESIGN.md`
  does not have
- When the design drift check runs
- Then the check fails and names that token

- Given an active requirement with no tagged test
- When the traceability check runs
- Then the check fails and names that requirement

- Given a test with no `[REQ-...]` or `@REQ-...` tag
- When the traceability check runs
- Then the check fails and names that test

#### Design drift check

`scripts/design/drift.ts`:

- Reads `SDD/design/tokens/tokens.json` and parses
  `SDD/design/DESIGN.md` with `lint()` from
  `@google/design.md/linter`, using `report.designSystem`.
- Pairs, from [design source](../../design/README.md):

  | `tokens.json` | `DESIGN.md` | Compared |
  | --- | --- | --- |
  | `color` | `colors` | Same names. Each value, lowercased, equals the resolved `hex`, lowercased |
  | `fontFamily` | `typography` | The set of `fontFamily` values equals the set of `fontFamily` fields across typography tokens |
  | `spacing` | `spacing` | Same names. Each value equals `<value><unit>` |
  | `radius` | `rounded` | Same names. Each value equals `<value><unit>` |
  | `breakpoint` | `## Layout` prose | Same names. Each value equals the prose value. Read from token lines only, see below |
  | `zIndex` | `## Elevation & Depth` prose | Same names. Each value equals the prose value. Read from token lines only, see below |

- Token lines. The check does not read free prose. In the
  `## Layout` and `## Elevation & Depth` sections, a token is
  declared only by a list item of exactly the form
  `` - `<name>`: `<value>` ``, matched per line by
  `` /^- `([A-Za-z0-9-]+)`: `([^`]+)`$/ ``. Other text and
  other inline code in those sections, such as
  `tokens/tokens.json` or `"zIndex": {}`, is ignored. The
  comparison is two-way: a token line with no `tokens.json`
  match fails, and a `tokens.json` token with no token line
  fails.
- Limit. A breakpoint or z-index value written in free prose
  rather than as a token line is not seen by the check.
- While every `tokens.json` group is empty, the check passes
  when the four `DESIGN.md` token maps are empty and the two
  sections have no token lines. A value in `DESIGN.md` with
  no `tokens.json` match fails.
- After the owner supplies values, the check fails on: a name
  in one file only; a value that differs; a section listed
  in `DESIGN.md` `omitted` while its paired group in
  `tokens.json` has values.
- It never edits either file.

#### Traceability check

`scripts/traceability/check.ts`:

- Active requirements: every `### REQ-<AREA>-<NNN>` heading
  in `SDD/specs/*/spec.md`, plus every such heading in
  `SDD/prd/*/spec.md` whose feature `status.md` reads
  `Current phase:` Implement, Tests, Review the code,
  Verify, or Deliver. A deferred ID is not a heading, so it
  is not active.
- Vitest tests: `vitest list --json`. Each name MUST contain
  at least one `[REQ-<AREA>-<NNN>]`. Each file MUST be under
  `tests/`.
- Playwright tests: `playwright test --list --reporter=json`.
  Each test MUST carry at least one `@REQ-<AREA>-<NNN>` tag.
  Each file MUST be under `automation/`.
- Fails when: an active requirement has no tagged test; a
  test has no tag; a tag names an ID that is not active; a
  test file is outside its tree.
- Output on pass: one line per active requirement with its
  test count.

#### CI workflow

`.github/workflows/ci.yml`, name `CI`:

- Triggers: `pull_request` to `main` (`opened`,
  `synchronize`, `reopened`), `push` to `main`, and
  `workflow_dispatch`. The `push` run gives the release
  workflow a result on the squash commit.
- `permissions: contents: read`. No secrets are read.
- `concurrency`: group by workflow and ref.
  `cancel-in-progress` is true only for `pull_request`
  events. A `push` run on `main` is never cancelled, so every
  squash commit gets its own `ci-pass` result.
- Runner `ubuntu-24.04`, `timeout-minutes: 20` per job.
- Every action is pinned to a full commit SHA chosen at
  implementation.
- Shared setup steps in each job: checkout;
  `actions/setup-node` with `node-version-file: .nvmrc`;
  `corepack enable`; cache the pnpm store keyed on the hash
  of `pnpm-lock.yaml`; `pnpm install --frozen-lockfile`.

| Job | Needs | Steps after setup | Artifacts |
| --- | --- | --- | --- |
| `static` | none | `pnpm tokens:check`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm lint:styles`, `pnpm lint:design-values`, `pnpm design:lint`, `pnpm design:drift` | none |
| `unit` | none | `pnpm test:coverage` | `coverage` (always) |
| `build` | none | `pnpm build` | `site-dist`: `apps/main/dist`, `apps/blog/dist` |
| `e2e` | `build` | download `site-dist` with `path: apps`; `pnpm exec playwright install --with-deps chromium webkit`; `pnpm e2e` | `playwright-report`, `playwright-test-results` (always) |
| `seo` | `build` | download `site-dist` with `path: apps`; `pnpm exec playwright install --with-deps chromium`; `pnpm seo:test` | `seo-report` (always) |
| `traceability` | none | `pnpm traceability`. No browser is installed, because `playwright test --list` needs none | none |
| `ci-pass` | all above | fail unless every needed job result is `success` | none |

- `ci-pass` runs with `if: always()`. It is the one required
  status check. Making it required is owner-only.
- `site-dist` round trip. `actions/upload-artifact` stores
  the two paths relative to their common parent `apps/`, as
  `main/dist/` and `blog/dist/`. `actions/download-artifact`
  with `path: apps` restores `apps/main/dist` and
  `apps/blog/dist`, where the `webServer` entries read them.
  If either directory is missing after the download,
  `static.ts` exits with `run pnpm build first` and the job
  fails.
- Artifacts use `actions/upload-artifact` with
  `retention-days: 14` and `if-no-files-found: error`, except
  `always` uploads use `if-no-files-found: warn`.

### REQ-HAR-010

WHEN a pull request is opened or updated, the system shall
build `apps/main` and `apps/blog`, serve their static output,
and run an SEO check on every page of each site. IF a page
has a missing, empty, or repeated `<title>` or
`<meta name="description">`, or a missing
`<link rel="canonical">`, THEN the system shall fail the SEO
check. IF two pages of the same site share a title or a
description, THEN the system shall fail the SEO check. IF
`sitemap.xml` or `robots.txt` is missing or invalid, or an
internal link is broken, THEN the system shall fail the SEO
check. IF the SEO check fails, THEN the pull request check
shall fail.

- Given a built page with no `<title>`
- When the SEO check runs
- Then the check fails and names that page

- Given two pages of one site with the same
  `<meta name="description">`
- When the SEO check runs
- Then the check fails and names both pages

- Given a built page with no `<link rel="canonical">`
- When the SEO check runs
- Then the check fails and names that page

- Given a site whose `sitemap.xml` is not valid sitemap XML,
  or whose `robots.txt` is missing
- When the SEO check runs
- Then the check fails

- Given a page with an internal link to a path that returns
  404
- When the SEO check runs
- Then the check fails and names the page and the link

- Given both built sites where every page meets those rules
- When the SEO check runs
- Then the check passes

Specification:

- Build. Locally `pnpm seo:check` runs `pnpm build`, then
  `pnpm seo:test`. In CI the `seo` job uses the `site-dist`
  artifact from `build`.
- Serve. The Playwright `webServer` entries from REQ-HAR-006
  serve each `dist` directory and the fixture site.
- Collect. `automation/seo/seo.spec.ts`, tagged
  `@REQ-HAR-010`, runs per site with production origin
  `https://abindran.com` or `https://blog.abindran.com`:
  1. Fetch `/robots.txt` and `/sitemap.xml`. Parse the
     sitemap with `DOMParser` in the page.
  2. Crawl HTML pages breadth-first from `/` and from every
     sitemap `<loc>`. A URL on either production origin, or a
     relative URL, is internal and is rewritten to the local
     server for its origin. Scope: only a URL on this site's
     origin is a page of this site. It is crawled, keyed by
     its page path under the [URL rule](#url-rule), and
     checked by every page rule. A link to the other site is
     only status-checked. It is not crawled, not counted as
     a page of this site, and not checked by the page,
     duplicate, or sitemap rules.
  3. For each HTML page, read from the DOM: every `title`
     element, every `meta[name="description"]`, every
     `link[rel="canonical"]`, and the URLs of `a[href]`,
     `link[href]`, `script[src]`, and `img[src]`.
  4. Request every internal URL once. Record status, and
     for a URL with a fragment, whether that `id` exists on
     the target page. A `308` from the local server is
     followed once, on the same origin, and the final status
     is recorded. An empty fragment, such as `href="#"`,
     needs no `id` and is not a fragment check.
  5. Record which URLs were requested, so the rules can tell
     a crawl that skipped `/` or a sitemap `<loc>` from one
     that fetched it.
- Decide. Pure rule functions in `scripts/seo/rules.ts` take
  the collected report and return failures, sorted by code,
  site, and path. The spec fails when the list is not empty,
  and prints one line per failure:
  `<code> <site> <path> <detail>`. The report and the
  failures are written to `test-results/seo/seo-report.json`.
- Failure codes:

  | Code | Condition |
  | --- | --- |
  | `SEO_TITLE_MISSING` | No `title` element, or its trimmed text is empty |
  | `SEO_TITLE_MULTIPLE` | More than one `title` element on a page |
  | `SEO_TITLE_DUPLICATE` | Two pages of one site with the same trimmed title. Names every page |
  | `SEO_DESCRIPTION_MISSING` | No `meta[name="description"]`, or its trimmed `content` is empty |
  | `SEO_DESCRIPTION_MULTIPLE` | More than one on a page |
  | `SEO_DESCRIPTION_DUPLICATE` | Two pages of one site with the same trimmed description. Names every page |
  | `SEO_CANONICAL_MISSING` | No `link[rel="canonical"]` |
  | `SEO_CANONICAL_MULTIPLE` | More than one on a page |
  | `SEO_CRAWL_INCOMPLETE` | No page was crawled; `/` was not requested or did not return 200 HTML; or a sitemap `<loc>` has no recorded request. The check never passes on an empty or partial crawl |
  | `SEO_CANONICAL_INVALID` | Not an absolute `https` URL on the site's production origin, has a query or fragment, or its path differs from the page path. Both paths follow the [URL rule](#url-rule) |
  | `SEO_SITEMAP_MISSING` | `/sitemap.xml` status is not 200 |
  | `SEO_SITEMAP_INVALID` | Not parseable XML; root is not `urlset` in `http://www.sitemaps.org/schemas/sitemap/0.9`; a `url` without one `loc`; a `loc` that is not an absolute URL on the production origin; a repeated `loc`; more than 50000 `url` entries; a `loc` whose page is not 200 HTML; a `loc` that differs from that page's canonical; a crawled page missing from the sitemap |
  | `SEO_ROBOTS_MISSING` | `/robots.txt` status is not 200 |
  | `SEO_ROBOTS_INVALID` | Content type is not `text/plain`; after removing a `#` comment and trimming, a non-blank line that is not `<field>:<value>`, where `<field>` is a token; an `Allow` or `Disallow` rule before any `User-agent`; no `Sitemap: <origin>/sitemap.xml` line; `Disallow: /` in the `User-agent: *` group |
  | `SEO_LINK_BROKEN` | An internal URL with status 400 or above, a network error, or a fragment whose `id` is missing |

- A 404 page is not a crawled page unless a link reaches it.
  `mailto:`, `tel:`, and other-origin URLs are not checked.
- `robots.txt` lines follow RFC 9309. `#` comments are
  ignored. A record the protocol does not define, such as
  `Crawl-delay`, is allowed.
- Fixture site. `tests/fixtures/seo-site/` is a small static
  site with a known broken page: its home page links to a
  path that returns 404, and its sitemap lists a `<loc>` the
  crawler must fetch. `automation/seo/crawler.spec.ts`,
  tagged `@REQ-HAR-010`, runs the crawler and the rules
  against it and asserts the exact failure list, including
  `SEO_LINK_BROKEN` for that page and link. It also asserts
  that `/` and every sitemap `<loc>` were requested.

### REQ-HAR-011

WHEN the author runs `git commit` in a checkout where the
workspace is installed, the system shall run lint and the
format check before the commit is created. IF either fails,
THEN the system shall abort the commit.

- Given a staged change that breaks lint
- When the author runs `git commit`
- Then the hook exits non-zero and no commit is created

- Given a tree where lint and the format check pass
- When the author runs `git commit`
- Then the commit is created

Specification:

- `pnpm install` runs `prepare`, which sets
  `core.hooksPath` to `.githooks`. No hook manager is added.
- `.githooks/pre-commit` is a POSIX `sh` file, mode `0755`,
  that runs, in order and stopping at the first failure:
  `pnpm run format:check`, `pnpm run lint`,
  `pnpm run lint:styles`, `pnpm run lint:design-values`.
- The hook checks and does not rewrite files. On a format
  failure it prints `run pnpm format, then stage the
  changes`.
- `git commit --no-verify` skips the hook. CI still runs the
  same commands in the `static` job.

### REQ-HAR-012

WHEN the owner dispatches the release workflow, the system
shall follow the release rules in the git skill and deploy
`apps/main` and `apps/blog` to Cloudflare Pages with
Wrangler. IF the Cloudflare secrets are not connected, THEN
the system shall fail the release before it creates a tag
and shall not deploy.

- Given no release tag, CI passed on `main` HEAD, a
  `[FEATURE]` pull request merged, and the secrets connected
- When the owner dispatches the release workflow
- Then the workflow creates the annotated tag `v0.1.0` on
  that commit and deploys both apps from it

- Given the Cloudflare secrets are not connected
- When the owner dispatches the release workflow
- Then the workflow fails, creates no tag, and deploys
  nothing

- Given only `[DOCS]` pull requests merged since the last tag
- When the owner dispatches the release workflow
- Then the workflow creates no tag and deploys nothing

- Given the dispatch names an existing release tag
- When the workflow runs
- Then it redeploys that tag and creates no tag

Release rules live only in
[git](../../_shared/skills/git/SKILL.md). This section names
how the workflow applies them.

`.github/workflows/release.yml`, name `Release`:

- Trigger: `workflow_dispatch` only, with inputs `ref`
  (string, default `main`) and `tag` (string, optional).
- `permissions: contents: write, checks: read`.
  `concurrency: release`, no cancel.
- Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
  Repository variables: `CF_PAGES_PROJECT_MAIN`,
  `CF_PAGES_PROJECT_BLOG`. See OQ-4.
- Steps, in order. A failing step stops the run.
  1. Checkout with full history and tags.
  2. Set up: `actions/setup-node` with
     `node-version-file: .nvmrc`; `corepack enable`;
     `pnpm install --frozen-lockfile`.
  3. `pnpm release:preflight`, with `CLOUDFLARE_API_TOKEN`
     and `CLOUDFLARE_ACCOUNT_ID` passed from secrets, and
     `CF_PAGES_PROJECT_MAIN` and `CF_PAGES_PROJECT_BLOG`
     passed from repository variables, as step `env`. Fails,
     before any tag, when one of them is empty, printing
     `release:preflight: deploy secrets not connected; no tag
     created`.
  4. Resolve the commit. With `tag`: the tag MUST exist,
     match `^v\d+\.\d+\.\d+$`, and be annotated; the commit
     is the tagged commit. Without `tag`: the commit is
     `ref` resolved to a SHA, and it MUST be an ancestor of
     `origin/main`.
  5. Verify CI. `gh api` reads check runs for that SHA. The
     latest `ci-pass` run MUST have conclusion `success`.
  6. Without `tag`: `pnpm release:next-version --to <sha>`
     prints the next version or `none`. On `none` the job
     writes a summary and ends with success, with no tag and
     no deploy.
  7. Checkout the commit, install frozen, `pnpm build`.
  8. Without `tag`: create the annotated tag `vX.Y.Z` with
     message `vX.Y.Z` on that commit and push it with
     `GITHUB_TOKEN`.
  9. Deploy, with the same secrets and variables as step
     `env`: `pnpm exec wrangler pages deploy apps/main/dist
     --project-name "$CF_PAGES_PROJECT_MAIN" --branch main`,
     then the same for `apps/blog/dist` and
     `CF_PAGES_PROJECT_BLOG`.
  10. Write the version, commit, and deploy URLs to the job
     summary.
- If step 9 fails after step 8, the tag stays. Tags are
  immutable. The owner reruns with `tag` set to redeploy.

`scripts/release/next-version.ts` (pure logic, Node
built-ins only):

- Input: the highest existing tag matching
  `^v\d+\.\d+\.\d+$` that is an ancestor of the commit, and
  the first-parent commit subjects from that tag, or from
  the root when no tag exists, to the commit.
- Each subject is read with
  `^\[(FEATURE|BUGFIX|BUILD|ENHANCEMENT|HOTFIX|DOCS)\] \S`.
  The bump table and the first-release rule come from the
  git skill.
- A subject without that prefix is skipped. It maps to
  `none`, per OQ-6. A range with only such subjects gives
  `none`. The first release stays `v0.1.0`.
- Output on stdout: `vX.Y.Z` or `none`.

## Deferred

`REQ-HAR-009` is not in this feature. It moves to
`002-blog-v1`, which covers CMS authoring on laptop or
desktop and on iPhone. This feature keeps the desktop and
WebKit iPhone viewport projects in REQ-HAR-006. The ID is
not reused. See the PRD `Changes` section.

## Traceability matrix

Vitest files carry `[REQ-...]` in each test name. Playwright
files carry `@REQ-...` on each test. Follow
[traceability](../../_shared/traceability.md).

| REQ | Vitest under `tests/` | Playwright under `automation/` | CI job |
| --- | --- | --- | --- |
| `REQ-HAR-001` | `workspace/workspace.test.ts`: workspace globs, `onlyBuiltDependencies` is the only other key, both apps, exact versions with `workspace:*` allowed only for workspace packages and `^`, `~`, or `workspace:^` failing, `.nvmrc`, `packageManager`, lockfile present, a lockfile that does not match a changed manifest fails `pnpm install --frozen-lockfile` in a temp copy; `config/astro-config.test.ts`: both apps set `trailingSlash: 'always'` and `build.format: 'directory'`; `config/sitemap.test.ts`: the sitemap page filter excludes `404.astro`, `[param]` paths, and `_`-prefixed files and folders | `main/home.spec.ts`: Blog link; `blog/home.spec.ts`: blog home loads | `unit`, `e2e` |
| `REQ-HAR-002` | `tokens/generate.test.ts`: empty input bytes, two runs equal, missing `zIndex` fails, each failure condition, empty nested object gives no token, built-ins only; `tokens/check.test.ts`: `--check` drift fails | none | `unit`, `static` |
| `REQ-HAR-003` | `styles/stylelint.test.ts`: literal `color`, `background-color`, `font-family`, and `z-index` each fail; `rgb()` and `calc()` values fail; generated `var()` passes with a fixture `tokensFile` that declares that token; unknown `var()` fails, fallback fails, `padding: 16px` fails, `border-radius` literal fails, width media query fails, declaring each generated prefix such as `--color-x` fails, a `var(--color-x)` usage is not reported as a declaration, generated file ignored; `lint:styles` with no CSS files exits `0`; `styles/design-values.test.ts`: `<style>`, `style=`, `.style.` and `setAttribute('style'`, arbitrary values including `scroll-m-[` and `scroll-p-[`, and a literal `(min-width: 640px)` fail; a `screens`-based query and `x.style.css` pass; in `.md` and `.mdx`, the same text inside a fenced block or an inline code span passes, outside them fails, and the reported line and column are correct; output lines match `lint:design-values: <file>:<line>:<column>: <reason>` | none | `unit`, `static` |
| `REQ-HAR-004` | `design/lint.test.ts`: current file passes, fixture with an error fails, fixture with a warning fails | none | `unit`, `static` |
| `REQ-HAR-005` | `config/vitest-config.test.ts`: include and exclude globs, coverage include; `traceability/check.test.ts`: untagged Vitest test fails, test outside `tests/` fails | none | `unit`, `traceability` |
| `REQ-HAR-006` | `config/playwright-config.test.ts`: three projects, `iPhone 15` WebKit, `Desktop Chrome`, `screenshot: 'on'`, `testMatch` globs, ports 4810 to 4812, the config loads with no `dist` present; `serve/static.test.ts`: routing, `/x` gives `308` to `/x/`, no `x.html` fallback, 404, traversal, content types, missing `--root` exits non-zero with `run pnpm build first` | `main/home.spec.ts`, `blog/home.spec.ts`: full-page screenshots in both viewports; `viewport/iphone.spec.ts`: WebKit and descriptor viewport | `unit`, `e2e` |
| `REQ-HAR-007` | `config/checks.test.ts`: root `tsconfig.json` strict options, apps extend `strictest`, app `typecheck` uses `--minimumFailingSeverity warning`, `lint` zero warnings, `build` builds both apps, `tsc` on a fixture with a type error exits non-zero, the OQ-1 linter on a fixture with one warning exits non-zero | `main/home.spec.ts`, `blog/home.spec.ts`: built output serves | `unit`, `static`, `build`, `e2e` |
| `REQ-HAR-008` | `ci/workflow.test.ts`: triggers, cancel in progress only for `pull_request`, every Commands entry in a job, `traceability` installs no browser, `ci-pass` needs all jobs, artifacts, `site-dist` downloaded with `path: apps`; `design/drift.test.ts`: empty pair passes, one-sided value fails, differing value fails, omitted section with values fails, a breakpoint or z-index token line with no `tokens.json` match fails, a `tokens.json` breakpoint or z-index with no token line fails, other inline code in those sections is ignored; `traceability/check.test.ts`: untested requirement fails, unknown ID fails, active set from phase | none | `unit`, `static`, `traceability` |
| `REQ-HAR-010` | `seo/rules.test.ts`: one fixture per failure code, including `SEO_CRAWL_INCOMPLETE` for an empty crawl, a skipped `/`, and an unfetched `<loc>`; `#` comment and `Crawl-delay` lines pass; `href="#"` passes; a link to the other site is not a page of this site; URL rule normalization; clean report passes | `seo/seo.spec.ts`: both built sites pass; `seo/crawler.spec.ts`: the fixture site gives the exact expected failures, including the known broken page | `unit`, `seo` |
| `REQ-HAR-011` | `hooks/pre-commit.test.ts`: runs in a temp repo with stub commands; a failing command aborts the commit, passing commands allow it; `prepare` sets `core.hooksPath` | none | `unit` |
| `REQ-HAR-012` | `release/next-version.test.ts`: docs-only gives `none`, no tag with feature gives `v0.1.0`, highest bump wins, no-tag docs-only gives `none`; `release/preflight.test.ts`: missing secret fails with `release:preflight: deploy secrets not connected; no tag created`; `release/workflow.test.ts`: Node and pnpm setup before preflight, secrets and variables passed as `env` to preflight and deploy, preflight before tag, CI verify before tag, tag input skips version and tag steps | none | `unit` |

Workflow YAML is checked as text in `ci/workflow.test.ts`
and `release/workflow.test.ts`, because no YAML parser is in
the stack.

## Owner-only

The agent lists these in the implementation pull request and
NEVER works around them. See
[bootstrap-harness](../../_shared/skills/bootstrap-harness/SKILL.md).

- Squash-only merge, with the pull request title as the
  squash commit message. Follow
  [git](../../_shared/skills/git/SKILL.md).
- Mark `CI / ci-pass` as a required status check on `main`.
- Tag protection for `v*` with a bypass for the release
  workflow.
- Create the two Cloudflare Pages projects from OQ-4,
  `abindran-main` and `abindran-blog`, as Direct Upload
  projects. A Direct Upload project has no Git auto-deploy
  to turn off.
- Add the secrets `CLOUDFLARE_API_TOKEN` and
  `CLOUDFLARE_ACCOUNT_ID`, and the variables
  `CF_PAGES_PROJECT_MAIN` and `CF_PAGES_PROJECT_BLOG`, set to
  `abindran-main` and `abindran-blog`.
- Supply visual token values in `SDD/design/`.
- Review the exact versions listed in the implementation
  pull request, including `onlyBuiltDependencies`.

## Out of scope

- Visual token values. The owner supplies them.
- The CMS, distribution connectors, Resend, D1 analytics,
  Keystatic, sandboxes, and every request-time route. They
  belong to `002-blog-v1`.
- Installing Tailwind in the apps. The bridge is generated
  and tested in the Tailwind v3 JavaScript `theme` shape. The
  first feature that styles UI wires it, on the Tailwind
  major line the owner names then. If that line is v4, that
  feature changes the bridge output to fit CSS `@theme`.
- A physical iOS device lab.
- Doc generation. The stack does not define it.
- A pull request title check in CI.
- External link checks. Only internal links are checked.

## Open questions

- OQ-1. Which linter and formatter? The stack names lint and
  a format check but no tool. This blocks `pnpm lint`,
  `pnpm format`, `pnpm format:check`, REQ-HAR-007, and
  REQ-HAR-011. Proposal: ESLint with `typescript-eslint` and
  `eslint-plugin-astro`, run with `--max-warnings 0`, and
  Prettier with `prettier-plugin-astro`.
  - Resolved 2026-12-18 by the owner at Gate 4: "Approve 001
    spec". ESLint with `typescript-eslint` and
    `eslint-plugin-astro`, run with `--max-warnings 0`, and
    Prettier. The default shown to the owner named Prettier
    without `prettier-plugin-astro`, so the approval does not
    cover the plugin. The plugin is a proposal, because
    Prettier needs it to format `.astro` files.
  - `prettier-plugin-astro` resolved 2026-12-18 by the owner
    at Gate 6: "Defaults , approved 001 plan". Prettier uses
    `prettier-plugin-astro` to format `.astro` files.
- OQ-2. Which Vitest coverage provider and which enforced
  threshold? The bootstrap skill requires a threshold, and
  the stack names none. Proposal: `@vitest/coverage-v8` with
  90 percent lines, branches, functions, and statements over
  `scripts/`. The threshold is reachable because scripts
  export their logic and tests import it in process. See
  [Conventions](#conventions).
  - Resolved 2026-12-18 by the owner at Gate 4: "Approve 001
    spec". `@vitest/coverage-v8` with a 90 percent threshold
    for lines, branches, functions, and statements over
    `scripts/`.
- OQ-3. Exact pins. The owner named pnpm, Node 22 LTS, and
  Astro 5. Confirm: pnpm major line 10, exact pnpm in
  `packageManager`, and a Node 22 floor of 22.18.0, the first
  22.x release with type stripping on by default, which the
  `.ts` harness scripts need. Also confirm these
  tool and version choices, which the owner has not named:
  - `@astrojs/cloudflare` on the last major line that
    supports Astro 5. The Gate 4 review reports that line as
    12.x, with peer `astro ^5.7.0`, and that the current
    15.x line needs a newer Astro. If confirmed, the Astro 5
    floor is 5.7.0.
  - `@astrojs/check` as a dev dependency, on the current
    release whose peer range accepts Astro 5. `astro check`
    needs it. It is not in the
    [tech stack](../../project/tech-stack.md), so the owner
    MUST confirm it, like OQ-1 and OQ-2. This spec does not
    add it to the stack.

  Other exact versions are resolved at implementation and
  reviewed in that pull request.
  - Resolved 2026-12-18 by the owner at Gate 4: "Approve 001
    spec". pnpm major line 10 with an exact pnpm in
    `packageManager`; Node 22 with a floor of 22.18.0;
    Astro 5; `@astrojs/cloudflare` on the last major line
    that supports Astro 5; `@astrojs/check` as a dev
    dependency. The `@astrojs/cloudflare` major line and the
    Astro 5 floor it implies are checked against the
    published peer ranges at implementation. Exact versions
    are still resolved at implementation and reviewed by the
    owner in that pull request.
- OQ-4. Cloudflare Pages project names for
  `CF_PAGES_PROJECT_MAIN` and `CF_PAGES_PROJECT_BLOG`, and
  the project type. Proposal: `abindran-main` and
  `abindran-blog`, both created as Direct Upload projects.
  `wrangler pages deploy` is meant for Direct Upload
  projects, a Direct Upload project has no Git auto-deploy
  to turn off, and a project's type cannot be changed after
  it is created.
  - Resolved 2026-12-18 by the owner at Gate 4: "Approve 001
    spec". `abindran-main` and `abindran-blog`, both Direct
    Upload projects.
- OQ-5. Home page `<title>` and `<meta name="description">`
  text for both placeholder pages. The SEO gate needs them.
  Proposal: titles `abindran.com` and `blog.abindran.com`;
  descriptions written by the owner.
  - Resolved 2026-12-18 by the owner at Gate 4: "Approve 001
    spec", accepting placeholder home page titles and
    descriptions. Titles `abindran.com` and
    `blog.abindran.com`. This spec reads that decision as
    also allowing placeholder descriptions, so it defines
    `abindran.com home page.` and
    `blog.abindran.com home page.`, derived from the site
    names. They are placeholders, not owner copy.
    `002-blog-v1` replaces them. See [Apps](#apps).
- OQ-6. How does the release treat a first-parent commit
  subject without a valid `[TYPE]` prefix, such as a commit
  made before the title rule? Proposal: map it to `none` and
  list it in the job summary.
  - Resolved 2026-12-18 by the owner at Gate 6: "Defaults ,
    approved 001 plan". A first-parent subject without a
    valid `[TYPE]` prefix is ignored when the version bump is
    computed. It maps to `none`. The first release stays
    `v0.1.0`.

### Gate 4 review items

The review findings are in [status](status.md).

- First review, finding 9. Spec location in `SDD/prd/`.
  - Resolved 2026-12-18 by the owner at Gate 4: "Approve 001
    spec". Specs stay in `SDD/prd/` until Deliver, then move
    to `SDD/specs/`.
- First review, findings 16, 17, 22, and 26. Pre-commit
  scope, rules stricter than the PRD or stack, hex-only
  color drift, and Node 22 end of life.
  - Open. These were not in the defaults shown to the owner
    at Gate 4. The plan follows this spec's text as written.
    That is a working default, not an owner confirmation.
    None of them blocks the plan.
- Second review, finding 5. `trailingSlash: 'always'`.
  - Resolved 2026-12-18 by the owner at Gate 4: "Approve 001
    spec". Every canonical URL, sitemap entry, and future
    cross-post `canonical_url` uses the trailing-slash form,
    such as `/posts/x/`.
- Second review, finding 6. Wording of REQ-HAR-011 and
  REQ-HAR-012.
  - Resolved 2026-12-18 by the owner at Gate 4: "Approve 001
    spec". The wording in this spec is confirmed.

`status` values and transitions: [workflow](../../_shared/workflow.md).
