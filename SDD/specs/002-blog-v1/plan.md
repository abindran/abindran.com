---
status: Approved
---

# Plan: Blog v1

## Source spec

[Spec 002 Blog v1](spec.md), `status: Approved` on
2026-12-18 ("Defaults, Approved 002"). See [status](status.md).
PRD: [PRD 002](../../prd/002-blog-v1/prd.md).

This plan is `Approved`. The Gate 6 fresh-context review on
2026-12-18 gave the verdict Pass. The owner approved Gate 6
on 2026-12-18 by merging PR #7. See [status](status.md).

This plan adds no work the spec does not require. Commands,
routes, status codes, and failure lines come from the spec
and are not restated here. File paths come from the spec,
except the helpers named in [Plan-named files](#plan-named-files).
Tools come from [tech stack](../../project/tech-stack.md).
Gates come from [workflow](../../_shared/workflow.md). Git
rules come from [git](../../_shared/skills/git/SKILL.md).

Gate 4 accepted the four spec defaults: publish commits to
`main` and does not deploy; `/keystatic/` is on demand and
reader pages stay static; a Series is one feed card;
Tailwind stays uninstalled.

Requirements: `REQ-BLOG-001` through `REQ-BLOG-004`,
`REQ-READ-001` through `REQ-READ-008`, `REQ-SEO-001`
through `REQ-SEO-003`, `REQ-ANA-001`, `REQ-ANA-002`,
`REQ-NWS-001`, `REQ-CMS-001` through `REQ-CMS-003`,
`REQ-XPOST-001` through `REQ-XPOST-003`, and
`REQ-DES-001`. Twenty-five IDs.

## Approach

### Gates and ordering

After the owner approves this plan at Gate 6, Gate 7
(Tasks) splits it into ordered tasks in `tasks.md`, each
naming a requirement ID, from the
[tasks template](../../_shared/templates/tasks.md). This
plan does not write `tasks.md`. Gate 8 does not start
before Gate 7 is done.

The work is two pull requests. Wave B starts from updated
`main` after Wave A is merged.

| Wave | Branch | Pull request title | Requirements |
| --- | --- | --- | --- |
| A | `feature__002_blog_v1_phase_a` | `[FEATURE] Blog v1 Phase A feed, reading, SEO, analytics, newsletter, and CMS` | Phase A IDs in the spec [Phases](spec.md#phases) table |
| B | `feature__002_blog_v1_phase_b` | `[FEATURE] Blog v1 Phase B sandboxes and cross-posting` | `REQ-READ-008`, `REQ-XPOST-001`, `REQ-XPOST-002`, `REQ-XPOST-003` |

Each wave has Gate 8 (Implement) and Gate 9 (Tests). The
workflow writes tests after the implementation, so steps
A1 to A9 and B1 to B3 create no new test file, with one
exception copied from the 001 plan: the SEO crawl spec is
the check itself. A6 creates
`automation/seo/fixtures.spec.ts` and adds `@REQ-SEO-003`
on the existing `automation/seo/seo.spec.ts` test, because
`pnpm seo:check` has to fail the build before Gate 9.
Each step is one commit and can be reverted on its own.
Nothing in a wave is pushed until that wave's Gate 9
verify table is green. The feature pull request opens at
Gate 11 of that wave, per
[git](../../_shared/skills/git/SKILL.md). Tests ship in
the same pull request as the implementation, per
[traceability](../../_shared/traceability.md).

Wave A steps A1 to A9 are Gate 8. Steps A10 to A12 are
Gate 9. Wave B steps B1 to B3 are Gate 8. Steps B4 and B5
are Gate 9.

`scripts/traceability/check.ts` is not modified. It reads
`### REQ-...` headings only from `spec.md`. Headings in
`phase-b.md` stay inactive.

### Working rules

- One commit per step. `git status` shows only that
  step's files before the commit.
- No inline or explanatory comments. TSDoc on exports
  only.
- Exact versions, no `^` or `~`. `workspace:*` only for
  workspace packages. Node is 22 at or above 22.18.0.
  pnpm is 10.34.10, from the root `packageManager` field.
  `.npmrc` already sets `save-exact=true`.
- Tailwind is not installed. No Tailwind package, plugin,
  config, or `@apply`. `SDD/design/DESIGN.md` and
  `SDD/design/tokens/tokens.json` stay untouched.
  `git diff` of `SDD/design/` against the Wave A base is
  empty, and the same for Wave B.
- CSS is only `apps/blog/src/styles/theme.css`,
  `apps/blog/src/styles/content.css`, and the existing
  token import. No `<style>` block and no `style`
  attribute. The theme block and the diagram rules are
  the [Theme](spec.md#theme) and [Design](spec.md#design)
  sections. Token-bearing properties wait until the
  matching token exists.
- Dev and CI use the in-memory D1 adapter, the in-memory
  Resend sink, no Giscus widget unless the four variables
  are set, and the copy path for every distribution
  platform. No step calls a live D1, Resend, Giscus, or
  cross-post API. Production secrets stay owner-only.
- The Vitest coverage gate stays the 001 gate: 90 percent
  lines, branches, functions, and statements for
  `scripts/**/*.ts`. Thresholds and the include list stay.
  New files under `scripts/` meet that gate once their
  tests exist. Modules under `apps/blog` stay outside the
  include. Their Vitest files still import them. This plan
  does not add `apps/` to the coverage include.
- An existing 001 test that asserts a command, manifest
  list, port list, or workflow step which this spec
  changes is updated in the same commit. The assertion
  keeps the 001 behavior and adds the 002 delta. New
  `REQ-BLOG`, `REQ-READ`, `REQ-SEO`, `REQ-ANA`,
  `REQ-NWS`, `REQ-CMS`, `REQ-XPOST`, and `REQ-DES` tests
  wait until Gate 9 of their wave.
- From the A1 commit until A11, `pnpm traceability` is
  non-zero because some Phase A requirements are active
  and have no tagged test yet. A11 tags every Phase A ID
  in Vitest, so the check can exit 0 before A12. The
  Playwright files are still required. Do not push Wave A
  until the A12 verify table is green. From the B1 commit
  until B4, traceability is non-zero for the four Phase B
  IDs. That failure is the expected result. Do not push
  Wave B until the B5 verify table is green.
  `pnpm test:coverage` may fall under 90 percent when a
  step adds or extends a `scripts/**/*.ts` file, and
  returns at the Gate 9 step that tests it.
- A scratch file used to prove a failure is deleted in
  the same step.
- IF a step needs a direct dependency this plan does not
  name, stop and ask the owner. Do not add it.
- IF a pinned release cannot meet a spec rule without a
  new visual token, a hex color, or a second confirm
  dialog, stop and ask. Do not invent the value and do
  not skip the rule.

### Dependencies

Pins were resolved from the npm registry on 2026-12-18.
Implementation installs these versions. IF a pin does not
install under Astro `5.18.2`, Node `>=22.18.0`, and pnpm
`10.34.10`, stop and ask. Do not move a package to a
newer major to make install succeed.

Already pinned, unchanged: `astro` `5.18.2`,
`@astrojs/cloudflare` `12.6.13`, root devDependencies in
`package.json`, pnpm `10.34.10`.

Phase A, `apps/blog` `dependencies`, installed in the step
that first imports them:

| Package | Version | Step |
| --- | --- | --- |
| `@astrojs/mdx` | `4.3.14` | A3 |
| `astro-expressive-code` | `0.44.4` | A3 |
| `katex` | `0.19.1` | A3 |
| `mermaid` | `13.0.0` | A3 |
| `pagefind` | `1.6.0` | A4 |
| `@keystatic/core` | `0.6.10` | A9 |
| `@keystatic/astro` | `6.0.0` | A9 |
| `@astrojs/react` | `4.4.2` | A9 |
| `react` | `19.3.1` | A9 |
| `react-dom` | `19.3.1` | A9 |
| `react-aria` | `3.50.0` | A9 |
| `react-stately` | `3.48.0` | A9 |
| `@keystar/ui` | `0.10.2` | A9 |

`@astrojs/mdx` `4.3.14` is the newest release whose peer
is `astro@^5`. `@astrojs/react` `4.4.2` is the newest 4.x
release. Later majors of both packages target Astro 6 or
Astro 7. The blog stays on Astro `5.18.2`.

`react-aria` `3.50.0`, `react-stately` `3.48.0`, and
`@keystar/ui` `0.10.2` are the peer set of
`@keystatic/core@0.6.10` (`@keystar/ui` `~0.10.1` accepts
`0.10.2`). They are declared because the CMS does not load
without them.

Phase A, `apps/blog` `devDependencies`, step A9:

| Package | Version |
| --- | --- |
| `@types/react` | `19.3.4` |
| `@types/react-dom` | `19.3.0` |

Those two are peers of `@astrojs/react@4.4.2`.

Phase A, root `devDependencies`, step A5:

| Package | Version |
| --- | --- |
| `@resvg/resvg-js` | `2.6.2` |

The OG generator is a root script, so the rasterizer lives
next to the other root scripts.

Phase B, `apps/blog` `dependencies`, step B2:

| Package | Version |
| --- | --- |
| `@codesandbox/sandpack-react` | `2.20.0` |

Not installed: Tailwind, a Resend SDK, a Giscus package, a
Godbolt package, `rehype-katex`, `jsdom`, `happy-dom`,
`puppeteer`, and `sharp`. Math calls `katex` from
`apps/blog/src/lib/math.ts`. Diagrams call `mermaid` from
`apps/blog/src/lib/diagram.ts`. Mail and distribution use
`fetch`. Godbolt is an `iframe` URL.

`pnpm-workspace.yaml` keeps `onlyBuiltDependencies` as an
empty array unless a command in this plan fails because a
dependency install script did not run. The install warning
already printed for `esbuild`, `sharp`, and `workerd` is
the 001 state. Do not add those names unless a step fails
without them. IF the package a failing step needs is
`pagefind` or `@resvg/resvg-js`, add that name in the same
commit and list it in the wave pull request. IF it is any
other package, stop and ask.

### Plan-named files

These paths are not in the spec. They are the modules the
pages and scripts call.

| Path | Role |
| --- | --- |
| `packages/profile/package.json` | Workspace package `@abindran/profile` |
| `packages/profile/src/index.ts` | Exports `profile` and `loadProfile` |
| `apps/blog/src/lib/entries.ts` | Sort, cards, tags, `assertEntries` |
| `apps/blog/src/lib/seo.ts` | Canonicals, JSON-LD, duplicate check |
| `apps/blog/src/lib/math.ts` | KaTeX MathML, `throwOnError: true` |
| `apps/blog/src/lib/diagram.ts` | Mermaid SVG or the fallback figure |
| `apps/blog/src/lib/store.ts` | D1 adapter and in-memory adapter |
| `apps/blog/src/lib/mail.ts` | Resend client and in-memory sink |
| `apps/blog/src/lib/distribute.ts` | Phase B platform payloads |
| `apps/blog/src/components/PageHeader.astro` | `h1`, theme button, Search link |
| `apps/blog/src/components/JsonLd.astro` | One `application/ld+json` script |
| `apps/blog/src/components/Entry.astro` | Badge, dates, reading time, tags, body |
| `apps/blog/src/components/Comments.astro` | Giscus or nothing |
| `apps/blog/src/components/ViewCount.astro` | Hidden view span on Posts and Notes |
| `apps/blog/src/components/NewsletterForm.astro` | Honeypot form and live region |
| `apps/blog/src/cms/previews.tsx` | Phase B drawer |
| `scripts/blog/d1-migrate.ts` | `d1:migrate` implementation |
| `apps/blog/astro.fixture.config.mjs` | Fixture `outDir` |
| `SDD/prd/002-blog-v1/phase-b.md` | Phase B headings while Wave A is open |

`apps/blog/src/components/Sandbox.tsx` is named by the spec.

### Shared script strings

npm runs these with `sh` and the package directory as the
working directory. Relative env paths in
`scripts/blog/view-manifest.ts` and `scripts/og/generate.ts`
resolve from `process.cwd()`. The default content root
`apps/blog/src/content` and the default manifest out path
resolve from the repo root. The repo root is the directory
that contains `pnpm-workspace.yaml`. A missing `posts` or
`notes` directory is an empty collection and writes `[]`.

`apps/main` `package.json`, final at A5:

```text
dev: node --disable-warning=ExperimentalWarning ../../scripts/og/generate.ts && astro dev
build: node --disable-warning=ExperimentalWarning ../../scripts/og/generate.ts && astro build
typecheck: astro check --minimumFailingSeverity warning
```

`apps/blog` `package.json`, final at A5 for `dev`, `build`,
and `typecheck`. `build:fixture` lands in A6.
`d1:migrate` lands in A7. `build:phase-b` lands in B2.

```text
dev: node --disable-warning=ExperimentalWarning ../../scripts/blog/view-manifest.ts && node --disable-warning=ExperimentalWarning ../../scripts/og/generate.ts && astro dev
build: node --disable-warning=ExperimentalWarning ../../scripts/blog/view-manifest.ts && node --disable-warning=ExperimentalWarning ../../scripts/og/generate.ts && astro build && pagefind --site dist
typecheck: node --disable-warning=ExperimentalWarning ../../scripts/blog/view-manifest.ts && astro check --minimumFailingSeverity warning
build:fixture: BLOG_CONTENT_ROOT=../../tests/fixtures/blog-content BLOG_PROFILE=../../tests/fixtures/blog-profile.json node --disable-warning=ExperimentalWarning ../../scripts/blog/view-manifest.ts && BLOG_CONTENT_ROOT=../../tests/fixtures/blog-content BLOG_PROFILE=../../tests/fixtures/blog-profile.json node --disable-warning=ExperimentalWarning ../../scripts/og/generate.ts && BLOG_CONTENT_ROOT=../../tests/fixtures/blog-content BLOG_PROFILE=../../tests/fixtures/blog-profile.json astro build --config astro.fixture.config.mjs && pagefind --site ../../tests/fixtures/blog-dist
d1:migrate: node --disable-warning=ExperimentalWarning ../../scripts/blog/d1-migrate.ts
```

Root `package.json`, final at A6:

```text
seo:check: pnpm build && pnpm --filter @abindran/blog build:fixture && pnpm seo:test
```

`seo:test` and `e2e` stay the 001 strings.
`tests/config/checks.test.ts` is updated in each step that
changes a script it asserts, and at A5 it expects the two
final `build` strings above. The blog `typecheck` string
is expected from A1. The main `typecheck` string stays the
001 string.

### Phase A

#### A1. Profile, collections, fixtures, view manifest

Goal: the profile package, the content schema, reading
time, the Phase A fixtures, and the view manifest. Phase B
headings leave `spec.md` so Wave A can sit at
`Current phase: Implement` with only Phase A IDs active.

First in this commit, before `Current phase` changes:

- Move `### REQ-READ-008` through the line before
  `### REQ-SEO-001` into `phase-b.md`.
- Move `### REQ-XPOST-001` through the line before
  `### REQ-DES-001` into `phase-b.md`.
- Move the four traceability rows for those IDs into
  `phase-b.md`.
- Leave the Distribution section, the sandbox bullets, and
  the Phase B wireframe in `spec.md`.
- Set `Current phase: Implement` in `status.md`.

`phase-b.md` states that it holds deferred headings and
that Wave B moves them back. It is not a second spec.

Files:

- Create `packages/profile/package.json`,
  `packages/profile/profile.json` (`name` `abindran`,
  `bio` `""`, `sameAs` `[]`), and
  `packages/profile/src/index.ts`.
- Create `apps/blog/src/content.config.ts` with the spec's
  `entry`, `seriesEntry`, and `chapter` schemas, glob
  loaders, and `BLOG_CONTENT_ROOT`. The globs do not treat
  `.gitkeep` as an entry.
- Create tracked glob bases
  `apps/blog/src/content/posts/.gitkeep`,
  `apps/blog/src/content/notes/.gitkeep`,
  `apps/blog/src/content/series/.gitkeep`, and
  `apps/blog/src/content/chapters/.gitkeep`. A fresh clone
  has those directories. They match no published entry.
- Create `apps/blog/src/lib/reading.ts` exporting
  `readingMinutes`.
- Create `apps/blog/src/lib/entries.ts` exporting the feed
  sort, the one Series card (a chapter is not a feed row),
  tag counts, and `assertEntries`. `assertEntries` writes
  `blog: <file>: <reason>` and exits non-zero for invalid
  calendar dates, duplicate title, duplicate description,
  unknown series, duplicate order, and
  `updatedAt before publishedAt`. Title and description
  uniqueness includes the fixed strings in the
  [page metadata](spec.md#page-metadata) table.
- Create `scripts/blog/view-manifest.ts`.
- Create the [Fixtures](spec.md#fixtures) tree:
  `tests/fixtures/blog-profile.json` and
  `tests/fixtures/blog-content/` with
  `posts/fixture-post`, `posts/fixture-draft`,
  `notes/fixture-note`, `series/fixture-series`, and
  `chapters/fixture-series/part-one`, `part-two`, and
  `part-three`. The post body contains a three-line fence
  `ts title="fixture.ts" {1,3}`, inline `$1+1$`, display
  `$$2+2$$`, one `flowchart LR` Mermaid fence, and one
  Mermaid fence whose source is `not mermaid`.
- Edit `apps/blog/package.json` so `dev`, `build`, and
  `typecheck` run the view manifest before `astro`. Pagefind
  and the OG generator are not on the scripts yet.
- Edit `apps/blog/package.json` and
  `apps/main/package.json` to depend on `@abindran/profile`
  with `workspace:*`.
- Edit `.gitignore` with the four spec paths.
- Edit `tests/workspace/workspace.test.ts` so `MANIFESTS`
  includes `packages/profile/package.json`.
- Edit `tests/config/checks.test.ts` for the blog script
  strings this step sets.
- Edit `pnpm-lock.yaml` by running `pnpm install`.

`astro.config.mjs` calls `assertEntries` from an Astro
integration hook on `dev` and `build`. The hook is added
here even though the pages arrive in A2, so a bad fixture
fails before render. The config file imports that function
from `entries.ts` only. Neither file imports
`astro:schema` or `astro:content`, so
`tests/config/astro-config.test.ts` can still load the
config.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm install --frozen-lockfile` | Exit `0` |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| `pnpm build` | Exit `0`. Both homepages still match the 001 titles and the main Blog link |
| `node --disable-warning=ExperimentalWarning scripts/blog/view-manifest.ts --out /tmp/view-slugs.json` | Writes `[]` and exit `0` |
| Same command with `BLOG_CONTENT_ROOT=tests/fixtures/blog-content` | JSON array `posts/fixture-post` and `notes/fixture-note` only |
| Scratch a fixture day `2026-13-40`, import `assertEntries` on that root | Non-zero, stderr `blog: <file>: invalid date`. Then restore the fixture |
| `pnpm test` | Exit `0`. The updated 001 tests pass |
| `pnpm test:coverage` | Non-zero if `view-manifest.ts` pulls coverage under 90 percent. Expected until A10 |
| `pnpm traceability` | Non-zero. Phase A IDs have no tests yet |

Requirements: `REQ-BLOG-001` (sort and fixtures),
`REQ-BLOG-004` (profile), `REQ-DES-001` (no design edit).

Risk and rollback:

- `astro check` may not resolve the `.ts` export of
  `@abindran/profile`. IF it does not, stop and ask. Do
  not add a compile step.
- Rollback: revert the A1 commit. `phase-b.md` leaves with
  it, and `status.md` returns to `Plan`.

#### A2. Reader shell, feed, series, tags, RSS, metadata

Goal: static reader routes, the homepage feed, series and
tag pages, newsletter result pages, RSS, sitemap, robots,
JSON-LD, and the theme stylesheet. The real site has no
published entries.

Files:

- Create `apps/blog/src/lib/seo.ts`.
- Create `apps/blog/src/styles/theme.css` with the
  [Theme](spec.md#theme) rules only.
- Create `apps/blog/src/middleware.ts` for the `noindex`
  paths.
- Create `apps/blog/src/components/PageHeader.astro`,
  `apps/blog/src/components/JsonLd.astro`, and
  `apps/blog/src/components/Entry.astro`.
- Create these pages, all static:
  `src/pages/posts/[slug].astro`,
  `src/pages/notes/[slug].astro`,
  `src/pages/series/index.astro`,
  `src/pages/series/[series].astro`,
  `src/pages/series/[series]/[chapter].astro`,
  `src/pages/tags/index.astro`,
  `src/pages/tags/[tag].astro`,
  `src/pages/search.astro` (the form shell; Pagefind results
  land in A4),
  `src/pages/newsletter/check-email.astro`,
  `src/pages/newsletter/confirmed.astro`,
  `src/pages/newsletter/confirm-failed.astro`,
  `src/pages/newsletter/rejected.astro`,
  `src/pages/newsletter/try-later.astro`, and
  `src/pages/rss.xml.ts`.
  Paths are under `apps/blog/`. The newsletter form
  component lands in A8.
- Create `apps/blog/astro.fixture.config.mjs`. It spreads
  `astro.config.mjs` and sets `outDir` to
  `../../tests/fixtures/blog-dist`.
- Edit both `BaseLayout.astro` files. Blog layout stacks
  the header from [Page metadata](spec.md#page-metadata),
  imports `theme.css` and the token CSS, and emits the RSS
  autodiscovery link. The theme script in the blog head is
  the inline script from the spec. It sets
  `documentElement.dataset.theme` only. It does not assign
  `element.style`. Main layout gains the same RSS link.
  Main title, description, `h1`, and Blog link stay the
  001 values. Main does not gain a theme toggle.
- `JsonLd.astro` renders exactly one
  `application/ld+json` script per page. Both homepages
  pass the shared `Person` object and that site's
  `WebSite` object through it. Post, note, chapter, series,
  and tag pages pass their nodes through the same
  component. The layout does not emit a second script.
  Every new public page renders inside its app's
  `BaseLayout`.
- Edit `apps/blog/src/pages/index.astro` for the feed and
  the empty copy.
- Edit both `sitemap.xml.ts` files so text nodes escape
  `&`, `<`, and `>`. Blog `GET` unions the glob paths with
  published content paths and dynamic tag paths. Static
  pages the glob already emits, including `/search/`,
  `/series/`, `/tags/`, and the newsletter utility pages,
  are not added a second time. Each `loc` appears once.
  Drafts, `/keystatic/`, and `/api/` stay out.
  `pagePath`, `pagePaths`, and `sitemapXml` keep the
  behavior `tests/config/sitemap.test.ts` already asserts.
- Edit `apps/blog/src/pages/robots.txt.ts` to the spec
  body, including both `Disallow` lines. Main robots stay
  the 001 body.
- Edit `apps/blog/package.json` and `pnpm-lock.yaml` only
  if the profile dependency was not linked in A1.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm lint:styles`, `pnpm lint:design-values` | Exit `0` |
| `pnpm build` | Exit `0` |
| `grep -c 'href="https://blog.abindran.com/rss.xml"' apps/main/dist/index.html apps/blog/dist/index.html` | `1` in each file |
| Blog home HTML | `h1` `blog.abindran.com`, a theme toggle button whose accessible name is `Use light mode` or `Use dark mode`, a link `Search` to `/search/`, and `No published entries.` |
| `curl` the built blog `/series/`, `/tags/`, `/search/`, and `/newsletter/confirmed/` through `serve:static` | `200` and the titles in the page-metadata table |
| Built blog `robots.txt` | The spec body, including `Disallow: /keystatic` and `Disallow: /api` |
| `pnpm test` | Exit `0` |
| `git diff -- SDD/design` | Empty |

Requirements: `REQ-BLOG-001`, `REQ-BLOG-002`,
`REQ-BLOG-003`, `REQ-BLOG-004`, `REQ-READ-004`,
`REQ-READ-006`, `REQ-SEO-002`, `REQ-DES-001`.

Risk and rollback:

- The inline theme script is required by the spec. It is
  not an explanatory comment.
- Rollback: revert the A2 commit.

#### A3. MDX, Expressive Code, KaTeX, Mermaid, Giscus

Goal: entry bodies render code, math, and diagrams, and
Giscus follows the spec's configuration rules.

Files:

- Add the A3 rows from [Dependencies](#dependencies) to
  `apps/blog/package.json`. Edit `pnpm-lock.yaml`.
- Edit `apps/blog/astro.config.mjs` to register
  `@astrojs/mdx` and `astro-expressive-code`. The theme
  object passed to Expressive Code uses `currentColor` and
  `transparent` only.
- Create `apps/blog/src/lib/math.ts` and
  `apps/blog/src/lib/diagram.ts`. Wire both through the MDX
  pipeline. No KaTeX stylesheet, no client KaTeX script,
  and no client Mermaid script.
- Create `apps/blog/src/styles/content.css` with the
  diagram rules from the spec. Import it from the blog
  layout.
- Create `apps/blog/src/components/Comments.astro`. Posts
  and Notes render it. Series landings and chapters do
  not.
- Edit `Entry.astro` so the body is the rendered MDX.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm install --frozen-lockfile` | Exit `0` |
| `pnpm --filter @abindran/blog build:fixture` | The script may not exist yet. Run the same commands by hand with the fixture env. Exit `0`. Stderr contains `mermaid: <file>: diagram failed to parse` |
| Fixture post HTML | MathML for `$1+1$` and `$$2+2$$`, no KaTeX script URL, an SVG diagram, the text `Diagram failed to render.`, the title `fixture.ts`, and no `giscus` URL |
| Search `apps/blog/src` and `apps/blog/astro.config.mjs` for a hex color, `rgb(`, or `hsl(` | No match in source. Vendor output under `dist` is out of scope |
| Scratch invalid math in a copy of the fixture, build that copy | Non-zero, stderr `blog: <file>: invalid math`. Then delete the copy |
| `pnpm lint:styles`, `pnpm lint:design-values`, `pnpm build`, `pnpm test` | Exit `0` |

Requirements: `REQ-READ-001`, `REQ-READ-002`,
`REQ-READ-003`, `REQ-READ-007`, `REQ-DES-001`.

Risk and rollback:

- IF Expressive Code cannot render a frame without a hex
  theme, stop and ask. Do not commit a hex theme.
- IF `mermaid@13.0.0` cannot emit SVG from Node without a
  DOM package, stop and ask. Do not add `jsdom`,
  `happy-dom`, or `puppeteer`.
- IF the fixture post's same-origin JS gzip exceeds 20
  KiB once A6 measures it, stop and ask. Do not raise the
  cap.
- Rollback: revert the A3 commit.

#### A4. Pagefind search

Goal: `/search/` queries the Pagefind index of published
entries. Pagefind assets are requested only from that page.

Files:

- Add `pagefind` `1.6.0` to `apps/blog` dependencies.
  Edit `pnpm-lock.yaml`. Add `pagefind` to
  `onlyBuiltDependencies` only under the rule in
  [Dependencies](#dependencies).
- Edit the blog `build` script so it runs the view
  manifest, then `astro build`, then `pagefind --site dist`.
  The OG generator is inserted in A5.
- Edit `apps/blog/src/pages/search.astro` so a query renders
  badge, title, excerpt, and canonical path, an unknown
  query renders `No matching entries.`, and an empty `q`
  renders the field and no result list.
- Edit `tests/config/checks.test.ts` for the blog `build`
  string.
- The fixture build command in A6's script also runs
  `pagefind` on `tests/fixtures/blog-dist`. Until that
  script exists, the A4 fixture check runs pagefind by hand
  after the fixture `astro build`.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm build` | Exit `0`. `apps/blog/dist/pagefind/pagefind.js` exists. `apps/main/dist` has no `pagefind` path |
| Fixture dist search page | The Pagefind UI script is referenced. The fixture post page HTML does not contain `pagefind` |
| `pnpm test`, `pnpm typecheck`, `pnpm lint` | Exit `0` |

Requirements: `REQ-READ-005`, `REQ-SEO-003` (search is the
only Pagefind page).

Risk and rollback:

- IF `pagefind --site dist` exits non-zero on a site with
  zero published entries, stop and ask. The empty
  production build has to stay green.
- Rollback: revert the A4 commit.

#### A5. OG images and CMS icon

Goal: build-time PNGs for both apps, Twitter and OG tags
on every public HTML page, and the CMS icon from the same
generator.

Files:

- Add `@resvg/resvg-js` `2.6.2` to root `devDependencies`.
  Edit `pnpm-lock.yaml`. Apply the
  `onlyBuiltDependencies` rule if install ignores it.
- Create `scripts/og/generate.ts`. It writes one PNG per
  public HTML page of each app, using the file names in
  [OG images](spec.md#og-images), into
  `apps/<app>/public/og/`, and writes
  `apps/blog/public/cms-icon.png`. A home-only set is not
  enough. It reads `BLOG_CONTENT_ROOT` and `BLOG_PROFILE`
  the same way the manifest and the profile package do.
  Same title, same badge, and same `tokens.json` produce
  the same bytes.
- Edit both apps' `dev` and `build` scripts to the final
  strings in [Shared script strings](#shared-script-strings).
  Blog `build` keeps the view manifest and `pagefind`.
- Edit `tests/config/checks.test.ts` so each app expects
  its final `dev` and `build` string.
- Edit both layouts to emit the OG and Twitter tags from
  [OG images](spec.md#og-images). `og:type` is `article`
  for a Post, Note, or chapter, and `website` otherwise.
- Edit `.prettierignore` and `eslint.config.mjs` ignores
  to add `apps/blog/src/generated/`, `apps/*/public/og/`,
  and `apps/blog/public/cms-icon.png`, matching the
  gitignore. `tests/fixtures/` is already ignored.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm build` | Exit `0`. `apps/blog/public/og/home.png` and `apps/main/public/og/home.png` exist, each 1200×630 and at most 200 KiB. `apps/blog/public/cms-icon.png` is 512×512 |
| Run the generator twice and `sha256sum` the blog home PNG | The two hashes match |
| Search `scripts/og/generate.ts` for a hex color, `rgb(`, `hsl(`, or a CSS color name | No match |
| Home HTML of both apps | `og:title` equals `<title>`, `og:image` is an absolute `https` URL, `twitter:card` is `summary_large_image` |
| `pnpm tokens:check`, `pnpm design:lint`, `pnpm design:drift`, `pnpm lint:design-values` | Exit `0` |
| `git diff -- SDD/design` | Empty |

Requirements: `REQ-SEO-001`, `REQ-DES-001`.

Risk and rollback:

- IF Resvg cannot rasterize an SVG that sets no color and
  no `font-family`, stop and ask. Do not add a color
  literal to the generator source.
- Rollback: revert the A5 commit.

#### A6. SEO gate, fixture crawl, lab Core Web Vitals

Goal: `pnpm seo:check` applies the 001 rules and the new
codes to both real sites and the fixture site. Lab LCP,
CLS, and INP come from `PerformanceObserver`.

Files:

- Edit `scripts/seo/rules.ts`. Add `SEO_OG_MISSING`,
  `SEO_OG_IMAGE`, `SEO_JSONLD_INVALID`, `SEO_RSS_INVALID`,
  `SEO_RSS_LINK_MISSING`, `SEO_ASSET_BUDGET`,
  `SEO_CWV_LCP`, `SEO_CWV_CLS`, and `SEO_CWV_INP` to the
  code union. Extend the report types with the OG tags,
  JSON-LD text, RSS body, gzip sizes, image size, font
  request count, and the three lab numbers. Failure lines
  stay the 001 format and sort by code with the existing
  codes.
- Update `tests/seo/rules.test.ts` in this commit. The
  builders typecheck with the new fields. Each existing
  exact failure list stays exact, so a 001 fixture does
  not gain a new code. Fill the new fields with passing
  values on those fixtures.
- Edit `automation/seo/crawl.ts` to collect those fields.
  On every crawled HTML page of both real sites and of the
  fixture site, `PerformanceObserver` records LCP as the
  `startTime` of the last `largest-contentful-paint`
  entry, and CLS as the sum of `layout-shift` values whose
  `hadRecentInput` is false. A missing LCP entry fails
  `SEO_CWV_LCP`. Record those two before any click.
  The INP sample is the maximum `duration` of `click`
  entries from one click on the theme toggle on each
  crawled blog page, real and fixture, and from one click
  on `Copy` on the fixture post. A missing sample on those
  pages fails `SEO_CWV_INP`. `apps/main` has no theme
  toggle and no `Copy` control. The crawl does not click a
  substitute there and does not emit `SEO_CWV_INP` for
  that site. Caps stay 2500 ms, 0.1, and 200 ms.
- Edit `automation/seo/seo.spec.ts` only if the crawl
  function signature changes. It still crawls the real
  main and blog dists and still expects no failures. Add
  `@REQ-SEO-003` beside the existing `@REQ-HAR-010` tag,
  because that crawl now enforces the new codes.
- Create `automation/seo/fixtures.spec.ts`, tagged
  `@REQ-SEO-001`, `@REQ-SEO-002`, and `@REQ-SEO-003`. It
  serves `blogFixtures` on port 4813 with origin
  `https://blog.abindran.com`, in its own crawl, and does
  not share an origins set with `apps/main`.
- Edit `automation/fixtures.ts` with `blogFixtures`: root
  `tests/fixtures/blog-dist`, port `4813`, origin
  `https://blog.abindran.com`. `siteUrl` gains that key.
  The file still has no import.
- Edit `playwright.config.ts` so `webServer` gains the
  static server for port 4813. Config load still does no
  filesystem check.
- Edit `apps/blog/package.json` with the `build:fixture`
  string.
- Edit the root `seo:check` string.
- Edit `.github/workflows/ci.yml`. The `e2e` job and the
  `seo` job each run
  `pnpm --filter @abindran/blog build:fixture` after
  Playwright install and before `pnpm e2e` or
  `pnpm seo:test`. No new action. Existing actions stay
  on their full SHAs. The `build` job artifact stays
  `apps/main/dist` and `apps/blog/dist`.
- Edit `tests/ci/workflow.test.ts` `JOB_COMMANDS` so `e2e`
  and `seo` expect that fixture command in that position.
- Edit `tests/config/playwright-config.test.ts` so
  `seo:check` expects the new string and `webServer`
  expects static ports 4810, 4811, 4812, and 4813. Port
  4814 arrives in A9.
- Edit `.gitignore` if `tests/fixtures/blog-dist/` is not
  already present from A1.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm seo:check` | Exit `0`. Real sites and the fixture site pass. `test-results/seo/seo-report.json` lists no failures |
| `sha256sum apps/blog/dist/index.html` before and after `build:fixture` | The real dist file is unchanged |
| Scratch: empty the fixture post description, then `pnpm seo:check` | Non-zero, and the report names that route. Then restore |
| `pnpm exec playwright test --list` | Exit `0` with no dist required for config load |
| `pnpm test`, `pnpm typecheck`, `pnpm lint` | Exit `0` |
| `grep -c 'uses:' .github/workflows/ci.yml` and the pinned-SHA count | Equal |

Requirements: `REQ-SEO-001`, `REQ-SEO-002`, `REQ-SEO-003`,
`REQ-HAR-006` (port 4813), `REQ-HAR-008` (workflow text),
`REQ-HAR-010` (the 001 crawl still passes).

Risk and rollback:

- Lab caps are hard failures. Gate 4 nit 18 stays open.
  This step does not raise a cap and does not turn a miss
  into a warning.
- The `seo` and `e2e` jobs stay at `timeout-minutes: 20`.
  IF the fixture build plus the crawl exceeds that on CI,
  stop and ask before changing the timeout.
- Rollback: revert the A6 commit.

#### A7. D1 view counts

Goal: `POST /api/views/` and `GET /api/views/<collection>/<slug>/`
with the in-memory adapter in dev and CI, and a hidden
count that the page script fills only on 200.

Files:

- Create `apps/blog/migrations/0001_init.sql` with the four
  tables from the spec.
- Create `scripts/blog/d1-migrate.ts` and the blog
  `d1:migrate` script.
- Create `apps/blog/src/lib/store.ts`. The D1 adapter runs
  the SQL. The memory adapter is used only when
  `locals.runtime.env.DB` is missing and
  `import.meta.env.DEV` or `process.env.CI` is true. Any
  other runtime with no `DB` writes nothing and returns
  the spec's 204 or `{ "count": 0 }` responses.
- Create `apps/blog/src/pages/api/views/index.ts` for
  `POST`, exporting `prerender = false`.
- Create `apps/blog/src/pages/api/views/[collection]/[slug].ts`
  for `GET`, exporting `prerender = false`.
- Create `apps/blog/src/scripts/views.ts` exporting the
  response parser the page calls.
- Create `ViewCount.astro` and render it from Post and Note
  pages only.
- Confirm the built route is `/api/views/` with no redirect.
  IF the file that serves the slashed path is
  `views.ts` rather than `views/index.ts`, use that file.
  The client posts to the slashed path.

Wave A originally left `wrangler.toml` out of this step.
`d1:migrate` treats a missing D1 binding as not
configured, prints `d1:migrate: DB binding is not
configured`, and exits 0. Do not invent a database id.
Shipped follow-up (Keystatic Cloudflare Pages, PRs #10 and
#11) adds local-only `apps/blog/wrangler.toml` with
`compatibility_date`, `nodejs_compat`,
`disable_nodejs_process_v2`, and the `DB` binding for
`wrangler pages dev` and D1. It MUST NOT set
`pages_build_output_dir`. Release still deploys
`apps/blog/dist`. Companion assets are fingerprinted by
`syncCmsAssets` during `view-manifest` (hashed
`cms.<hash>.{css,js}`, `sha384` SRI, generated
`cms-assets.ts`), injected inside `<head>` by middleware,
and long-cached via `apps/blog/public/_headers` while
Keystatic HTML stays `no-store`.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm --filter @abindran/blog d1:migrate` | Exit `0` and the not-configured line |
| `pnpm typecheck`, `pnpm lint`, `pnpm build` | Exit `0` |
| `pnpm seo:check` | Exit `0`. The view script counts toward the 20 KiB same-origin JS cap |
| Fixture post HTML | One `[data-view-count]` and it is `hidden`. Series and chapter HTML have none |
| `pnpm test:coverage` | May stay under 90 percent until A11 covers `d1-migrate.ts` and the manifest |

Requirements: `REQ-ANA-001`, `REQ-ANA-002`.

Risk and rollback:

- The static server does not run the function. Playwright
  covers the page script with `page.route` in A12. Vitest
  calls the handler with a mock request.
- IF `pnpm seo:check` reports `SEO_ASSET_BUDGET`, stop and
  ask. Do not raise the 20 KiB cap.
- Rollback: revert the A7 commit.

#### A8. Newsletter double opt-in

Goal: the subscribe and confirm endpoints, the sink when
Resend is unset, and the form on the homepage and every
entry page.

Files:

- Create `apps/blog/src/lib/mail.ts`. Empty
  `RESEND_API_KEY`, `RESEND_FROM`, or `RESEND_AUDIENCE_ID`
  selects the sink. The sink stores `{ to, subject, text }`
  and the audience add. It does not call the network.
- Create `apps/blog/src/pages/api/newsletter/subscribe.ts`
  and `apps/blog/src/pages/api/newsletter/confirm.ts`,
  each exporting `prerender = false`.
- Create `NewsletterForm.astro` and render it on the
  homepage and every entry page. The form `action` is
  `/api/newsletter/subscribe/`. The page script and the
  native POST both use that path.
- The result pages from A2 stay the redirect targets.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm --filter @abindran/blog build:fixture` | Exit `0` |
| Fixture home HTML | A form posting to `/api/newsletter/subscribe/`, a honeypot named `company`, and `aria-live="polite"` |
| `pnpm seo:check` | Exit `0`. Newsletter utility paths are in the fixture sitemap once each. The form script stays inside the 20 KiB cap |

Requirements: `REQ-NWS-001`.

Risk and rollback:

- A prefetch of the confirm URL must not consume the token.
  The handler checks `Purpose` and `Sec-Purpose` before it
  writes. A11's `newsletter.test.ts` asserts that.
- IF `pnpm seo:check` reports `SEO_ASSET_BUDGET`, stop and
  ask. Do not raise the 20 KiB cap.
- Rollback: revert the A8 commit.

#### A9. Keystatic, drafts, one-tap publish

Goal: `/keystatic/` on desktop Chromium and iPhone 15
WebKit, draft persistence, image upload, in-CMS preview,
and one-tap publish in local mode. Production config
commits to `main` and does not deploy. CI does not complete
GitHub OAuth.

Files:

- Add the A9 dependency rows and the two `@types` packages.
  Edit `pnpm-lock.yaml`.
- Edit `apps/blog/astro.config.mjs` to register
  `@astrojs/react` and `@keystatic/astro`. Reader
  `output` stays `'static'`.
- Create `apps/blog/keystatic.config.ts`. Collections match
  [Content](spec.md#content). Storage is `local` when
  `import.meta.env.DEV` is true, and `github` for repo
  `abindran/abindran.com` otherwise. GitHub secrets stay
  off the client bundle.
- Create `apps/blog/src/cms/drafts.ts` exporting
  `saveDraft`, `loadDraft`, and `discardDraft`.
- Create `apps/blog/public/cms.webmanifest` with the spec
  fields and no `theme_color` or `background_color`. The
  admin page links it and `/cms-icon.png`, and sets
  `apple-mobile-web-app-capable` and
  `mobile-web-app-capable`. Reader pages do not link the
  manifest.
- Add the two `Publish` buttons and `Discard draft` on the
  editor. Both Publish buttons submit the same Keystatic
  save. There is no second confirm control and no
  `window.confirm`.
- Edit `playwright.config.ts` with the dev `webServer` on
  `127.0.0.1:4814`. The command is
  `pnpm --filter @abindran/blog dev -- --host 127.0.0.1 --port 4814`.
  The ready URL is `http://127.0.0.1:4814/keystatic/`.
- Edit `tests/config/playwright-config.test.ts` so the
  `webServer` expectation is static ports 4810 to 4813
  plus that dev command on 4814.

No `Sandbox` module, no preview drawer, and no
`POST /api/distribute/` route in this wave.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm install --frozen-lockfile` | Exit `0` |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm lint:styles`, `pnpm lint:design-values` | Exit `0` |
| `pnpm build` | Exit `0`. `apps/blog/dist` has no `/keystatic/` HTML file |
| `pnpm seo:check` | Exit `0`. Reader HTML has no Keystatic or React script URL. Same-origin JS stays inside the 20 KiB cap |
| `pnpm --filter @abindran/blog dev -- --host 127.0.0.1 --port 4814` | `/keystatic/` returns 200 or 302. Then stop the server |
| `pnpm exec playwright test --list` | Exit `0` |
| `pnpm test` | Exit `0` |
| `git diff -- SDD/design` | Empty |

Requirements: `REQ-CMS-001`, `REQ-CMS-002`, `REQ-CMS-003`,
`REQ-DES-001`, `REQ-HAR-006`.

Risk and rollback:

- IF the pinned Keystatic save always opens a confirm
  dialog, stop and ask.
- IF `pnpm seo:check` reports `SEO_ASSET_BUDGET` because
  React or Keystatic landed in a reader page, stop and
  ask. Do not raise the cap. Do not switch reader
  `output` away from `'static'`.
- Production publish commits to `main` through Keystatic
  GitHub storage. The status text is `Committed.`. The
  save does not dispatch the release workflow and does not
  run Wrangler. Local mode writes the file and shows
  `Saved locally.`.
- IF `@keystatic/astro@6.0.0` does not set OAuth `state`
  and a session cookie on Cloudflare Pages, stop and ask.
  Do not add a second login. CI still uses local mode.
- IF a Keystatic control works only on hover, stop and ask.
  Do not restyle it with a new token.
- Image bytes are stored under
  `apps/blog/src/assets/uploads/<id>/`. The A12 CMS test
  uses a scratch id and deletes it.
- Rollback: revert the A9 commit.

### Phase A tests (Gate 9)

A10 to A12 create the files in the
[traceability matrix](spec.md#traceability-matrix) for the
Phase A IDs. Vitest names include `[REQ-...]`. Playwright
tests carry `@REQ-...`. Playwright files under
`automation/blog/` run in `desktop-chromium` and
`iphone-webkit` (`devices['iPhone 15']`). The `seo`
project runs the crawl specs. Screenshots stay `on`.

`REQ-DES-001` extends `tests/styles/design-values.test.ts`.
The existing `REQ-HAR-004` tests in that file stay.

| Step | IDs | Files |
| --- | --- | --- |
| A10 | `REQ-BLOG-001`–`004`, `REQ-READ-001`–`007`, `REQ-DES-001` | `tests/blog/feed.test.ts`, `entry.test.ts`, `series.test.ts`, `identity.test.ts`, `code.test.ts`, `math.test.ts`, `mermaid.test.ts`, `tags.test.ts`, `search.test.ts`, `theme.test.ts`, `comments.test.ts`, plus the `REQ-DES-001` cases in `tests/styles/design-values.test.ts` |
| A11 | `REQ-SEO-001`–`003`, `REQ-ANA-001`, `REQ-ANA-002`, `REQ-NWS-001`, `REQ-CMS-001`–`003` | `tests/seo/blog-rules.test.ts`, `tests/blog/og.test.ts`, `views.test.ts`, `newsletter.test.ts`, `cms-config.test.ts`, `cms-draft.test.ts`, `publish.test.ts` |
| A12 | The Playwright column of those IDs | `automation/blog/feed.spec.ts`, `entry.spec.ts`, `series.spec.ts`, `identity.spec.ts`, `tags.spec.ts`, `search.spec.ts`, `theme.spec.ts`, `comments.spec.ts`, `views.spec.ts`, `newsletter.spec.ts`, `cms.spec.ts`. SEO Playwright files already exist from A6 |

`REQ-ANA-001` has no Playwright file. `REQ-DES-001` has
no Playwright file. `REQ-READ-001`, `REQ-READ-002`, and
`REQ-READ-003` share `automation/blog/entry.spec.ts`.
`REQ-CMS-001` through `REQ-CMS-003` share
`automation/blog/cms.spec.ts`.

A12 browser notes:

- Reader specs use `blogFixtures` at
  `http://127.0.0.1:4813`.
- `views.spec.ts` uses `page.route` on
  `POST /api/views/`. A 200 `{ "count": 3 }` shows
  `3 views`. A 503, a failed route, and a 204 leave
  `[data-view-count]` hidden.
- `comments.spec.ts` covers the unset variables on the
  fixture static page. The configured case and the blocked
  script case start `astro dev` on port 4817 for
  `desktop-chromium` and port 4818 for `iphone-webkit`,
  with the four `PUBLIC_GISCUS_*` variables set and
  `BLOG_CONTENT_ROOT` on the Phase A fixture. Those ports
  are not `webServer` entries. The test stops the server.
  The shared 4814 server stays without Giscus variables.
- `cms.spec.ts` uses `http://127.0.0.1:4814/keystatic/` on
  both projects. It creates a Note, uploads a 10 KiB PNG
  with alt text, checks the preview, checks
  `scrollWidth <= clientWidth` on iPhone 15, types a draft,
  reloads, discards, and publishes once in local mode. The
  scratch slug and the upload id include the project name,
  so `desktop-chromium` and `iphone-webkit` do not write
  the same file while `fullyParallel` stays true. It
  deletes that scratch content file and that scratch
  upload. A forced IndexedDB rejection still restores from
  `localStorage`. `REQ-CMS-001`, `REQ-CMS-002`, and
  `REQ-CMS-003` are separate tests, each tagged with its
  own ID.
- `entry.spec.ts` sets one diagram SVG `width` to `2000`
  and asserts the document does not scroll horizontally.
  That number is not a spacing token.
- `newsletter.spec.ts` asserts the live region. A failed
  `fetch` shows `The signup could not be sent. Try again later.`

Verify after each of A10 and A11: `pnpm test` passes for
the files written so far, and `pnpm test:coverage` is at
or above 90 percent once `scripts/blog/` and `scripts/og/`
have tests. After A12, every command below passes:

| Command | Expected |
| --- | --- |
| `pnpm install --frozen-lockfile` | Exit `0` |
| `pnpm tokens:check`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm lint:styles`, `pnpm lint:design-values`, `pnpm design:lint`, `pnpm design:drift` | Exit `0` |
| `pnpm test:coverage` | Exit `0`. Lines, branches, functions, and statements at or above 90 percent |
| `pnpm build`, then `pnpm e2e` | Exit `0`. `desktop-chromium` and `iphone-webkit` pass. Screenshots exist under `test-results/` |
| `pnpm seo:check` | Exit `0`. Lab LCP, CLS, and INP are inside the caps. A budget miss is a non-zero exit |
| `pnpm traceability` | Exit `0`. One line per active requirement, count at least 1. The four Phase B IDs are not active |
| `git diff -- SDD/design` | Empty |
| `pnpm --filter @abindran/blog d1:migrate` with no binding | Exit `0` and the not-configured line |

Risk and rollback:

- Coverage short of 90 percent is fixed by adding tests.
  Thresholds stay.
- Rollback: revert the failing A10, A11, or A12 commit.

### Phase B

Wave B starts from updated `main` after Wave A is merged.
Phase A URLs, the D1 tables, and the newsletter contract
stay. `SDD/design/` stays untouched. Tailwind stays
uninstalled.

#### B1. Restore Phase B headings

Goal: the four Phase B IDs are active before their code
lands, and `spec.md` is again the only copy.

Files:

- Move the three blocks from `phase-b.md` back to their
  original places in `spec.md`.
- Delete `phase-b.md`.
- Leave `Current phase: Implement`.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm traceability` | Non-zero. The four Phase B IDs have no tests. Expected until B4 |
| `pnpm test`, `pnpm lint`, `pnpm typecheck` | Exit `0` |

Requirements: the phase boundary in the spec
[Phases](spec.md#phases) section.

Risk and rollback:

- Duplicate headings fail review. After this step, `spec.md`
  contains each ID once.
- Rollback: revert the B1 commit.

#### B2. Lazy Sandpack and Godbolt

Goal: `Sandbox` renders a static placeholder, then loads
one runtime on scroll-into-view or on `Load sandbox`.

Files:

- Add `@codesandbox/sandpack-react` `2.20.0`. Edit
  `pnpm-lock.yaml`.
- Create `apps/blog/src/components/Sandbox.tsx` with the
  props from the spec. `@codesandbox/sandpack-react` is
  loaded with dynamic `import()` inside the click handler
  or the intersection handler. Godbolt has no package. Its
  iframe `src` is an `https://godbolt.org/` URL that
  includes the source. The initial HTML has no iframe and
  no URL containing `sandpack` or `godbolt`.
- Create `tests/fixtures/blog-phase-b/posts/sandbox-post.mdx`
  with both sample bodies from the spec, title
  `Sandbox post`, description
  `A fixture post with sandboxes.`, and `publishedAt`
  `2026-12-18`. Create empty
  `notes`, `series`, and `chapters` directories beside
  `posts`, each with a `.gitkeep`, so every glob base
  exists.
- Add `build:phase-b`. It sets `BLOG_CONTENT_ROOT` to
  `../../tests/fixtures/blog-phase-b`, runs the manifest
  and the OG generator, then
  `astro build --config astro.phase-b.config.mjs`.
  That config spreads `astro.config.mjs` and sets `outDir`
  to `../../tests/fixtures/blog-phase-b-dist`.
- Create `apps/blog/astro.phase-b.config.mjs`.
- Edit `.gitignore` with `tests/fixtures/blog-phase-b-dist/`.
- The Phase A `build:fixture` script does not read the
  Phase B root.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm --filter @abindran/blog build:phase-b` | Exit `0` |
| Phase B post HTML | A `Load sandbox` button for each sample, a `pre` of the source, no iframe, no `sandpack` URL, and no `godbolt` URL |
| `pnpm --filter @abindran/blog build:fixture` | Exit `0`. The fixture dist has no sandbox post |
| Scratch `kind="other"` in a copy of the post, build that copy | Non-zero, stderr `blog: <file>: unknown sandbox`. Then delete the copy |
| `pnpm lint:design-values`, `pnpm lint:styles` | Exit `0` |

Requirements: `REQ-READ-008`, `REQ-DES-001`.

Risk and rollback:

- The Sandpack package must not be in the initial module
  graph of the page. A12's successor B4 asserts no request
  during the load event.
- Rollback: revert the B2 commit.

#### B3. Cross-post API and preview drawer

Goal: the seven-platform drawer and
`POST /api/distribute/<platform>/`. Publish, save, and
build do not call it.

Files:

- Create `apps/blog/src/lib/distribute.ts` with the Dev.to,
  Hashnode, X, and Bluesky request bodies, the copy text,
  the limits, and `Intl.Segmenter` for Bluesky. X treats
  an app-only bearer as a missing secret. Tests pass a
  fixed clock into the Bluesky record.
- Create `apps/blog/src/pages/api/distribute/[platform].ts`,
  exporting `prerender = false`. Any other platform is 404.
  The handler rebuilds `canonical_url`. It accepts a fake
  `fetch` in Vitest. With the platform secrets unset it
  returns the copy body and performs no network call.
- Create `apps/blog/src/cms/previews.tsx` and mount it on
  the Keystatic editor. Rows, buttons, counts, and the
  over-limit copy state follow the spec wireframe and the
  distribution table. Controls this feature adds are
  native elements. The drawer is absent from the Wave A
  editor.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm build` | Exit `0` |
| `pnpm --filter @abindran/blog dev -- --host 127.0.0.1 --port 4814` | The editor shows seven preview rows. Then stop the server |
| A handler call with no secrets, from a one-off `node` script that imports `distribute.ts` | Copy mode, and the process attempts no socket to those hosts |
| `git diff -- SDD/design` | Empty |

Requirements: `REQ-XPOST-001`, `REQ-XPOST-002`,
`REQ-XPOST-003`.

Risk and rollback:

- Local dev accepts the CSRF pair from `127.0.0.1` or
  `localhost` without a GitHub session. Production still
  requires the Keystatic session cookie. CI uses the local
  rule.
- Rollback: revert the B3 commit.

### Phase B tests (Gate 9)

| Step | IDs | Files |
| --- | --- | --- |
| B4 | `REQ-READ-008`, `REQ-XPOST-001`, `REQ-XPOST-002`, `REQ-XPOST-003` | `tests/blog/sandbox.test.ts`, `preview.test.ts`, `distribute.test.ts`, `automation/blog/sandbox.spec.ts`, `automation/blog/preview.spec.ts` |

`sandbox.spec.ts` builds with `build:phase-b` and serves
`tests/fixtures/blog-phase-b-dist` from the static server
on port 4815 for `desktop-chromium` and port 4816 for
`iphone-webkit`. Those ports are not `webServer` entries.
The test starts and stops them. After the load event, no
request URL contains `sandpack` or `godbolt`. Activating
`Load sandbox` loads that runtime.

`preview.spec.ts` uses the 4814 dev server on both
projects. It asserts the seven rows, `40/280` and `Post`
for X, `Copy` for Medium, and the canonical URL on every
row. Activating Dev.to with no secret shows the copy
result and does not change the Hashnode row. A scratch
entry slug includes the project name so the two projects
do not edit one file. `REQ-XPOST-001`, `REQ-XPOST-002`,
and `REQ-XPOST-003` are separate tests, each tagged with
its own ID.

`distribute.test.ts` injects a fake `fetch` for the Dev.to
success body, a missing-secret copy body, a remote
failure fallback, the Bluesky and X cases, and a canonical
mismatch. One platform's result does not change another.

#### B5. Wave B verify

| Command | Expected |
| --- | --- |
| `pnpm install --frozen-lockfile` | Exit `0` |
| `pnpm tokens:check`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm lint:styles`, `pnpm lint:design-values`, `pnpm design:lint`, `pnpm design:drift` | Exit `0` |
| `pnpm test:coverage` | Exit `0` at or above 90 percent |
| `pnpm build`, `pnpm --filter @abindran/blog build:fixture`, `pnpm --filter @abindran/blog build:phase-b`, then `pnpm e2e` | Exit `0` on `desktop-chromium` and `iphone-webkit` |
| `pnpm seo:check` | Exit `0`. The Phase A fixture post still has no `sandpack` or `godbolt` URL |
| `pnpm traceability` | Exit `0` for every active ID, including the four Phase B IDs |
| `git diff -- SDD/design` | Empty |

Risk and rollback:

- Rollback: revert the failing B4 commit. B1 stays only
  if the headings and the tests land together before
  push. Do not push B1 without B4.

### After Gate 9 of each wave

- Gate 10. Fresh-context code review, per
  [review](../../_shared/skills/review/SKILL.md). Findings
  go in [status](status.md). The author of the wave does
  not review it.
- Gate 11. With the verdict Pass, open that wave's pull
  request per [git](../../_shared/skills/git/SKILL.md).
  The pull request lists the exact versions installed,
  any `onlyBuiltDependencies` names, and the owner-only
  steps. `CI / ci-pass` has to be green.
- Gate 12. After Wave B and the Keystatic follow-up fixes
  are on `main`, move the spec to
  `SDD/specs/002-blog-v1/spec.md` with `status: Delivered`.
  Wave A did not move the spec, because Phase B behavior
  was not shipped yet. Deliver landed on
  `bugfix__req_cms_002_draft_restore` after PRs #8–#12
  merged. IF the owner merges first, follow
  "Merge before cleanup" in
  [git](../../_shared/skills/git/SKILL.md).

## Owner-only

The agent lists these in the wave pull requests and does
not work around them.

- Approve this plan at Gate 6. Pending.
- Squash-merge each wave. The agent does not merge.
- Supply visual tokens and the later visual-theme pass.
- Create the D1 database `abindran-blog` and the `DB`
  binding on the Pages project `abindran-blog`.
- The Resend domain, `RESEND_API_KEY`, `RESEND_FROM`, and
  `RESEND_AUDIENCE_ID`.
- The GitHub OAuth app for Keystatic, and a check that the
  callback sets OAuth state on Cloudflare Pages.
- Giscus repository and category ids, if comments should
  appear in production.
- API secrets for Dev.to, Hashnode, Bluesky, and X, if
  those direct publishes should run in production.
  `X_ACCESS_TOKEN` is a user token, not an app-only bearer.
- The intro bio and `sameAs` links in
  `packages/profile/profile.json`.
- Repository settings already required by feature 001:
  squash-only merge, and `CI / ci-pass` as a required
  check.

## Traceability summary

| REQ | Wave step | Gate 9 tests | Projects |
| --- | --- | --- | --- |
| `REQ-BLOG-001` | A1, A2 | A10, A12 | Vitest, both browser projects |
| `REQ-BLOG-002` | A2, A3 | A10, A12 | Vitest, both browser projects |
| `REQ-BLOG-003` | A2 | A10, A12 | Vitest, both browser projects |
| `REQ-BLOG-004` | A1, A2 | A10, A12 | Vitest, both browser projects |
| `REQ-READ-001` | A3 | A10, A12 | Vitest, both browser projects |
| `REQ-READ-002` | A3 | A10, A12 | Vitest, both browser projects |
| `REQ-READ-003` | A3 | A10, A12 | Vitest, both browser projects |
| `REQ-READ-004` | A2 | A10, A12 | Vitest, both browser projects |
| `REQ-READ-005` | A4 | A10, A12 | Vitest, both browser projects |
| `REQ-READ-006` | A2 | A10, A12 | Vitest, both browser projects |
| `REQ-READ-007` | A3 | A10, A12 | Vitest, both browser projects |
| `REQ-READ-008` | B2 | B4 | Vitest, both browser projects |
| `REQ-SEO-001` | A5, A6 | A11, A12 | Vitest, `seo` |
| `REQ-SEO-002` | A2, A6 | A11, A12 | Vitest, `seo` |
| `REQ-SEO-003` | A4, A6 | A11, A12 | Vitest, `seo` |
| `REQ-ANA-001` | A7 | A11 | Vitest |
| `REQ-ANA-002` | A7 | A11, A12 | Vitest, both browser projects |
| `REQ-NWS-001` | A8 | A11, A12 | Vitest, both browser projects |
| `REQ-CMS-001` | A9 | A11, A12 | Vitest, both browser projects |
| `REQ-CMS-002` | A9 | A11, A12 | Vitest, both browser projects |
| `REQ-CMS-003` | A9 | A11, A12 | Vitest, both browser projects |
| `REQ-XPOST-001` | B3 | B4 | Vitest, both browser projects |
| `REQ-XPOST-002` | B3 | B4 | Vitest, both browser projects |
| `REQ-XPOST-003` | B3 | B4 | Vitest, both browser projects |
| `REQ-DES-001` | A1 through B3 | A10 | Vitest |

`pnpm traceability` is the check that every active ID has
a test and that every test names an active ID. Wave A
activates the twenty-one Phase A IDs. Wave B activates the
remaining four. `REQ-DES-001` is the Vitest file
`tests/styles/design-values.test.ts` from A10. B5 runs
that file again with the Phase B sources. B4 does not add
a second design test.

## Open questions

None. Gate 4 closed OQ-1 through OQ-4. The Gate 6 review
added none. Gate 4 nits 17, 18, and 19 stay as recorded
in [status](status.md). This plan follows the spec for
each: the bot list is unchanged, the lab caps stay hard
failures, and the newsletter result pages stay in the
sitemap.

## Risks

- `@astrojs/mdx@4.3.14` and `@astrojs/react@4.4.2` are
  pinned because newer majors peer on Astro 6 or 7. A
  failed install stops for the owner.
- `mermaid@13.0.0` and Expressive Code may not meet the
  build-time SVG rule or the no-hex theme rule. Each case
  stops. No extra package and no hex theme is added in
  this plan.
- The 20 KiB gzip script cap and the lab caps can fail a
  correct structural page. The caps stay. A miss stops for
  the owner.
- Keystatic's GitHub storage and OAuth state are not
  exercised in CI. Local mode is the automated publish
  path. Production OAuth is owner-only.
- `pnpm test:coverage` ignores `apps/blog`. A handler bug
  there is caught by the Vitest files that import it, not
  by the coverage percentage.
- The traceability check reads `Current phase:` from
  `status.md`. Wave A sets `Implement` only after the
  Phase B headings have moved. Wave B deletes `phase-b.md`
  only after those headings are back in `spec.md`.
- Gate 6 review on 2026-12-18 is Pass. Findings are in
  [status](status.md). Findings 17, 18, and 19 from the
  spec review stay open. The plan follows the approved
  spec text for them.

`status` values and transitions: [workflow](../../_shared/workflow.md).
