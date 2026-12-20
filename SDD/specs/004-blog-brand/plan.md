---
status: Approved
---

# Plan: Blog display brand (`Abindran Blog`)

## Source spec

[Spec 004 Blog brand](spec.md), `status: Delivered` after
Gate 12. Gate 4 approval on 2026-12-20 was `Approve 004
spec, merge PR #19 once CI passes, and start Gate 5
plan`. See [status](status.md).
PRD: [PRD 004](../../prd/004-blog-brand/prd.md).

This plan adds no work the spec does not require.
Commands, routes, status codes, and failure lines come
from the shipped [002 spec](../002-blog-v1/spec.md)
and are not restated here. Exact display strings come from
the [004 Display brand](spec.md#display-brand) table.
Tools come from [tech stack](../../project/tech-stack.md).
Gates come from [workflow](../../_shared/workflow.md). Git
rules come from [git](../../_shared/skills/git/SKILL.md).

Requirement: `REQ-BRAND-001`. One ID.

## Approach

### Gates and ordering

After the owner approves this plan at Gate 6, Gate 7
(Tasks) splits it into ordered tasks in `tasks.md`, each
naming `REQ-BRAND-001`, from the
[tasks template](../../_shared/templates/tasks.md). This
plan does not write `tasks.md`. Gate 8 does not start
before Gate 7 is done.

One implementation pull request after Gate 7:

| Wave | Branch | Pull request title | Requirements |
| --- | --- | --- | --- |
| A | `feature__004_blog_brand` | `[FEATURE] Rename blog display title to Abindran Blog` | `REQ-BRAND-001` |

Gate 8 (Implement) is steps I1 and I2. Gate 9 (Tests) is
step T1. Gate 12 (Deliver) is step D1. Spec, Plan, Tasks,
and status stay under `SDD/prd/004-blog-brand/` until
Gate 12 moves them to `SDD/specs/004-blog-brand/` (same
path rule as 001/002). The PRD stays under `SDD/prd/` and
is not edited after it is `Delivered`.

At the start of Gate 8, set `Current phase: Implement` in
`status.md`. That activates `REQ-BRAND-001` for
`pnpm traceability` while the Spec still lives under
`SDD/prd/` (`scripts/traceability/check.ts` already reads
active `SDD/prd/*/spec.md`). Do not move the Spec to
`SDD/specs/` before Gate 12.

Nothing is pushed until the T1 verify table is green. The
feature pull request opens at Gate 11, per
[git](../../_shared/skills/git/SKILL.md). Tests ship in
the same pull request as the implementation, per
[traceability](../../_shared/traceability.md).
`scripts/traceability/check.ts` is not modified.

### Working rules

- One commit per step. `git status` shows only that
  step's files before the commit.
- No inline or explanatory comments. TSDoc on exports
  only.
- No new dependency. Exact versions stay. No `^` or `~`.
- `SDD/design/` stays untouched. `git diff` of
  `SDD/design/` against the implementation base is empty.
- No visual redesign, layout change, token invent, or
  Tailwind install.
- Hostname and URL surfaces stay on their shipped values:
  Astro `site` origins, canonicals, RSS href and channel
  `link` / self link, confirm URL host, sitemap/robots
  hostnames, main Blog nav href and text `Blog`, footer
  domain cross-links, entry-type OG badges
  (Post / Note / Series / Chapter).
- Display-string replacements apply only to surfaces in
  the Spec Display brand table. Do not change a
  non-homepage `homeGraph` WebSite `name` argument that
  the Spec does not name.
- Do not edit Delivered `001` / `002` display strings
  before step D1.
- A scratch file used to prove a failure is deleted in
  the same step.
- IF a step needs a direct dependency this plan does not
  name, stop and ask the owner. Do not add it.

### Display brand constant

One reader-facing blog brand string:

`Abindran Blog`

Derived lock strings from the Spec table:

| Surface | Exact string |
| --- | --- |
| Homepage `<title>`, `h1`, `og:title` | `Abindran Blog` |
| Fallback homepage meta description | `Abindran Blog home page.` |
| RSS channel `title` and `description` | `Abindran Blog` |
| RSS autodiscovery `title` (both apps) | `Abindran Blog` |
| Blog homepage `WebSite` JSON-LD `name` | `Abindran Blog` |
| OG second-line badge that previously used the site host | `Abindran Blog` |
| Homepage OG generator title | `Abindran Blog` |
| CMS web manifest `name` | `Abindran Blog CMS` |
| CMS web manifest `short_name` | `Blog CMS` |
| Keystatic `ui.brand.name` | `Abindran Blog` |
| Generated `cms-icon.png` title | `Abindran Blog` |
| Generated `cms-icon.png` badge | `Blog` |
| Newsletter confirmation body first line | `Confirm your subscription to Abindran Blog.` |

### I1. Application display strings

Goal: every Spec display surface reads `Abindran Blog`
(or the derived CMS/newsletter/description string).
Hostname and URL arguments stay.

Files:

- Edit `apps/blog/src/pages/index.astro`: `title` and
  homepage `homeGraph` name from `blog.abindran.com` to
  `Abindran Blog`. Origin argument stays
  `https://blog.abindran.com`. Do not edit other pages'
  `homeGraph` name arguments.
- Edit `apps/blog/src/layouts/BaseLayout.astro`: RSS
  autodiscovery `title` from `blog.abindran.com` to
  `Abindran Blog`. `href` stays
  `https://blog.abindran.com/rss.xml`.
- Edit `apps/main/src/layouts/BaseLayout.astro`: the same
  RSS autodiscovery `title` change. `href` stays. Main
  homepage title, description, `h1`, and Blog nav stay.
- Edit `apps/blog/src/lib/seo.ts`: fallback
  `homeDescription` return value to
  `Abindran Blog home page.`; RSS channel `<title>` and
  `<description>` to `Abindran Blog`. `SITE` origin
  constant stays `https://blog.abindran.com`.
- Edit `apps/blog/src/lib/entries.ts`: `FIXED_TITLES`
  homepage reserved title from `blog.abindran.com` to
  `Abindran Blog`; default `homeDescription` arguments on
  `collectEntryErrors` and `assertEntries` to
  `Abindran Blog home page.`.
- Edit `apps/blog/src/lib/mail.ts`: confirmation body
  first line to exactly
  `Confirm your subscription to Abindran Blog.`. Confirm
  URL host and path stay
  `https://blog.abindran.com/api/newsletter/confirm/`.
- Edit `apps/blog/public/cms.webmanifest`: `name` to
  `Abindran Blog CMS`. `short_name` stays `Blog CMS`.
- Edit `apps/blog/keystatic.config.ts`: `ui.brand.name`
  from `Blog CMS` to `Abindran Blog`.
- Edit `scripts/og/generate.ts`: homepage OG `title` and
  every site-host `badge` string from
  `blog.abindran.com` to `Abindran Blog`; `cms-icon.png`
  generator call from `ogSvg("Blog CMS", "Blog", ...)` to
  `ogSvg("Abindran Blog", "Blog", ...)`. Entry-type badges
  from `badgeFor` stay Post / Note / Series / Chapter.
  No color literal is added.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| `pnpm build` | Exit `0` |
| Built blog `index.html` | `<title>` and `h1` are `Abindran Blog`; `og:title` is `Abindran Blog`; fallback description is `Abindran Blog home page.` when bio is empty; homepage `WebSite` JSON-LD `name` is `Abindran Blog`; canonical / `Astro.site` origin remains `https://blog.abindran.com` |
| Built main and blog `index.html` | RSS autodiscovery `title="Abindran Blog"` and `href="https://blog.abindran.com/rss.xml"` once each |
| Built blog `/rss.xml` | Channel title and description `Abindran Blog`; link and self link on `https://blog.abindran.com` |
| `apps/blog/public/cms.webmanifest` | `name` `Abindran Blog CMS`, `short_name` `Blog CMS` |
| `apps/blog/keystatic.config.ts` | `ui.brand.name` is `Abindran Blog` |
| `git diff -- SDD/design` | Empty |
| `git diff -- SDD/specs` | Empty in this step |

Requirements: `REQ-BRAND-001`.

Risk and rollback:

- Non-homepage pages that still pass the hostname as a
  `homeGraph` WebSite `name` stay as shipped. The Spec
  names only the homepage `WebSite` name.
- Rollback: revert the I1 commit.

### I2. Regenerate `cms-icon.png` and OG PNGs

Goal: the generated CMS icon and blog OG PNGs match the
new title and badge strings. `apps/blog/public/cms-icon.png`
and `apps/*/public/og/` stay gitignored; regenerate by
running the existing generator through the app `build` /
`dev` scripts, not by hand-editing PNG bytes.

Files:

- No new source file. Running `pnpm build` (or the blog
  `dev`/`build` script path that already invokes
  `scripts/og/generate.ts`) rewrites
  `apps/blog/public/cms-icon.png` and blog OG PNGs from
  the I1 generator strings.
- Confirm `cms-icon.png` is 512×512 and uses title
  `Abindran Blog` with badge `Blog`. Confirm homepage
  `apps/blog/public/og/home.png` uses title and site-host
  badge `Abindran Blog`.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm build` | Exit `0`. `apps/blog/public/cms-icon.png` exists at 512×512. `apps/blog/public/og/home.png` exists at 1200×630 and ≤ 200 KiB |
| `pnpm tokens:check`, `pnpm design:lint`, `pnpm design:drift`, `pnpm lint:design-values` | Exit `0` |
| `git status -- apps/blog/public/cms-icon.png apps/blog/public/og` | Untracked or ignored generated files only; no forced add of gitignored PNGs |

Requirements: `REQ-BRAND-001`.

Risk and rollback:

- IF Resvg output changes only because the title string
  changed, that is expected. Do not add a color literal.
- Rollback: revert I1 (and this commit if any tracked file
  changed). Delete regenerated ignored PNGs by rebuilding
  from `main` if needed.

### T1. Tests (Gate 9)

Goal: every active `REQ-BRAND-001` matrix row has a tagged
test, and existing assertions that locked the old display
strings match the new ones. Hostname/URL assertions stay.

Files:

- Create `tests/blog/brand.test.ts`, tagged
  `[REQ-BRAND-001]`. Assert the Spec table strings in
  source or via exported helpers: homepage title /
  fallback description / RSS channel title and description /
  RSS autodiscovery title / homepage `WebSite` name /
  Keystatic brand / manifest `name` and `short_name` /
  cms-icon generator title and badge / OG site-host badge
  default. Assert the newsletter confirmation body first
  line is exactly
  `Confirm your subscription to Abindran Blog.` by calling
  `createMailer` / the mail helper (this suite reaches that
  path; Playwright `newsletter.spec.ts` does not). Assert
  origins and confirm URL host remain
  `https://blog.abindran.com`.
- Edit `automation/blog/home.spec.ts`: expect title and
  `h1` `Abindran Blog`. Keep existing harness tags. Add
  `@REQ-BRAND-001`.
- Edit `automation/blog/identity.spec.ts`: assert blog
  homepage `WebSite` `name` is `Abindran Blog`, RSS
  autodiscovery title is `Abindran Blog`, and href stays
  `https://blog.abindran.com/rss.xml`. Main title and Blog
  nav stay. Add `@REQ-BRAND-001`.
- Edit `automation/blog/newsletter.spec.ts`: add a test
  tagged `@REQ-BRAND-001` on a path this suite already
  reaches (fixture homepage subscribe form). Assert the
  form still posts to `/api/newsletter/subscribe/`. Do not
  claim this suite reaches confirmation mail or assert the
  confirmation body here. The exact body line is only in
  `tests/blog/brand.test.ts`.
- Edit existing Vitest locks that still expect the old
  display brand on Spec surfaces:
  - `tests/blog/cms-config.test.ts` manifest `name`
  - `tests/blog/og.test.ts` homepage / site-host badge
    strings passed into `ogSvg` and `badgeFor`
- Do not edit `tests/blog/identity.test.ts` unless a
  failing assertion appears; it passes a hostname into
  `homeGraph` for the blog graph but does not assert
  `WebSite.name`. Prefer locking homepage `WebSite` name
  in `brand.test.ts` and `identity.spec.ts`.
- Do not edit `tests/seo/blog-rules.test.ts` for brand
  strings; it is outside the Spec matrix.
- Do not weaken a hostname or URL assertion.
- Do not edit Delivered `001` / `002` specs in this step.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm test:coverage` | Exit `0` at or above 90 percent |
| `pnpm build`, then `pnpm e2e` | Exit `0` on `desktop-chromium` and `iphone-webkit` |
| `pnpm seo:check` | Exit `0` |
| `pnpm traceability` | Exit `0`. `REQ-BRAND-001` count at least 1 |
| `pnpm tokens:check`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm design:lint`, `pnpm design:drift` | Exit `0` |
| `git diff -- SDD/design` | Empty |

Requirements: `REQ-BRAND-001`.

Risk and rollback:

- From the Implement phase start until T1 lands,
  `pnpm traceability` is non-zero because
  `REQ-BRAND-001` is active without tags. Expected. Do not
  push until this verify table is green.
- Rollback: revert the T1 commit.

### D1. Deliver-stage shipped Spec string updates

Goal: after the feature code is verified, update Delivered
`001` / `002` display strings so SDD matches the shipped
brand, then move 004 artifacts to `SDD/specs/`. Do not run
this step before I1–T1 are green.

Files (exact Spec [SDD alignment](spec.md#sdd-alignment-at-deliver) list):

- Edit `SDD/specs/001-harness-and-ci/spec.md` Apps home
  table: `apps/blog` title `Abindran Blog`; description
  `Abindran Blog home page.`. Update the OQ-5 resolution
  note to record that `004-blog-brand` set those strings.
  Canonical `site` URLs stay.
- Edit `SDD/specs/002-blog-v1/spec.md` only the display
  strings named in the 004 Spec alignment section:
  Conventions homepage title/h1; Page metadata `/` title,
  fallback description, homepage `h1`; Wireframes homepage
  header and Keystatic header; Newsletter confirmation
  first line; CMS manifest `name`, cms-icon title/badge,
  Keystatic `ui.brand.name`; OG second-line site-host badge
  and empty-token pin title; SEO/RSS channel title and
  description and autodiscovery `title`. Hostname/URL
  lines stay. `SDD/design/DESIGN.md` stays untouched.
- Move `spec.md`, `plan.md`, `tasks.md`, and `status.md`
  from `SDD/prd/004-blog-brand/` to
  `SDD/specs/004-blog-brand/`. Set Spec frontmatter to
  `status: Delivered`. Update `status.md` phase to Deliver
  and feature `status` to `Delivered`.
- Do not edit `SDD/prd/004-blog-brand/prd.md` after it is
  `Delivered`.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm traceability`, `pnpm format:check`, `pnpm design:lint`, `pnpm tokens:check`, `pnpm design:drift`, `pnpm lint` | Exit `0` |
| Search `SDD/specs/001-harness-and-ci/spec.md` and `SDD/specs/002-blog-v1/spec.md` for leftover display locks `blog.abindran.com home page.`, homepage title-only `blog.abindran.com` in the named sections, `Blog CMS` as Keystatic brand, and `blog.abindran.com CMS` | No match in the alignment sections. Hostname URL lines still match |

Requirements: `REQ-BRAND-001` (Deliver alignment only).

Risk and rollback:

- Editing Delivered specs before code ships was a Gate 4
  Should-Fix. This step is Gate 12 only.
- Rollback: revert the D1 commit.

### After Gate 9

- Gate 10. Fresh-context code review, per
  [review](../../_shared/skills/review/SKILL.md). Findings
  go in [status](status.md). The author does not review.
- Gate 11. With verdict Pass, open the feature pull
  request per [git](../../_shared/skills/git/SKILL.md).
  `CI / ci-pass` has to be green. The agent does not merge.
- Gate 12. Run D1.

## Owner-only

The agent lists these and does not work around them.

- Approve this plan at Gate 6.
- Owner review and squash-merge of the feature pull
  request.
- Production deploy via the release workflow only.
- Repository settings already required by feature 001:
  squash-only merge, and `CI / ci-pass` as a required
  check.

## Traceability summary

| REQ | Wave step | Gate 9 tests | Projects |
| --- | --- | --- | --- |
| `REQ-BRAND-001` | I1, I2, D1 | T1 (`tests/blog/brand.test.ts`, `automation/blog/home.spec.ts`, `automation/blog/identity.spec.ts`, `automation/blog/newsletter.spec.ts`) | Vitest, both browser projects |

`pnpm traceability` is the check that every active ID has
a test and that every test names an active ID. Confirmation
body text is locked in Vitest. Playwright
`newsletter.spec.ts` carries `@REQ-BRAND-001` on a
reachable subscribe-form assertion only.

## Open questions

None. Gate 4 closed the Spec defaults. This plan follows
the approved Spec display table and the Deliver alignment
list.

## Risks

- Existing 001/002 tests and Playwright homes still lock
  the hostname display brand until T1 updates them in the
  same feature pull request.
- `cms-icon.png` and OG PNGs are gitignored. CI and local
  verify depend on the generator running during `build`.
- Setting `Current phase: Implement` activates
  `REQ-BRAND-001` for traceability before T1. That red
  check is expected until T1. The Spec stays under
  `SDD/prd/` until Gate 12.
- Delivered `001`/`002` string edits stay deferred to D1 so
  SDD does not claim the new brand before code ships.

`status` values and transitions: [workflow](../../_shared/workflow.md).
