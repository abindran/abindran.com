---
status: Delivered
---

# Plan: Main site (`abindran.com`)

## Source spec

[Spec 003 Main site](spec.md), `status: Approved` on
2026-12-20 ("Approve 003 spec, merge PR #20 once CI
passes, and start Gate 5 plan"). See [status](status.md).
PRD: [PRD 003](prd.md).

This plan is `Approved` at Gate 6 on 2026-12-20. The
owner's words were "Approve 003 plan (no trailing slash),
merge PR #22 once CI passes, and start implementation".
Open question 1 accepted the recommended default: keep
shipped WebSite `url` without a trailing slash. The Gate 6
fresh-context review verdict is Pass. See
[status](status.md). The author did not review this plan.

This plan adds no work the spec does not require. Commands,
routes, status codes, and failure lines come from the spec
and are not restated here. File paths come from the spec,
except the helpers named in
[Plan-named files](#plan-named-files). Tools come from
[tech stack](../../project/tech-stack.md). Gates come from
[workflow](../../_shared/workflow.md). Git rules come from
[git](../../_shared/skills/git/SKILL.md).

Gate 4 accepted the six Gate 2 defaults plus Spec Decision
7 (no Tailwind; generated CSS custom properties only).

Requirements: `REQ-MAIN-001` through `REQ-MAIN-012`. Twelve
IDs.

## Approach

### Gates and ordering

After the owner approves this plan at Gate 6, Gate 7
(Tasks) splits it into ordered tasks in `tasks.md`, each
naming a requirement ID, from the
[tasks template](../../_shared/templates/tasks.md). This
plan does not write `tasks.md`. Gate 8 does not start
before Gate 7 is done.

The work is one feature pull request on branch
`feature__003_main_site`, title
`[FEATURE] Build abindran.com main site`. Gate 8 steps
A1 to A7 create no new test file except where an existing
001/002 assertion would break (those assertions update in
the same commit). Gate 9 steps B1 to B3 write the matrix
tests. Nothing is pushed until the Gate 9 verify table is
green. The feature pull request opens at Gate 11, per
[git](../../_shared/skills/git/SKILL.md). Tests ship in the
same pull request as the implementation, per
[traceability](../../_shared/traceability.md).

`scripts/traceability/check.ts` is not modified. It reads
`### REQ-...` headings from `spec.md` once
`Current phase: Implement`. Until Implement, the draft
stays under `SDD/prd/003-main-site/` so `REQ-MAIN-*` stay
inactive.

### Working rules

- One commit per step. `git status` shows only that
  step's files before the commit.
- No inline or explanatory comments. TSDoc on exports
  only.
- Exact versions, no `^` or `~`. `workspace:*` only for
  workspace packages. Node is 22 at or above 22.18.0.
  pnpm is 10.34.10. Do not add a direct dependency this
  plan does not name. IF a step needs one, stop and ask.
- Tailwind is not installed. No Tailwind package, plugin,
  config, or `@apply`. `SDD/design/DESIGN.md` and
  `SDD/design/tokens/tokens.json` stay untouched.
  `git diff` of `SDD/design/` against the feature base is
  empty.
- CSS for main is only `apps/main/src/styles/*.css` plus
  the token import. No `<style>` block and no `style`
  attribute. No hex, `rgb(`, `hsl(`, named color, or
  `var(--token, fallback)`.
- From the A1 commit until B3, `pnpm traceability` is
  non-zero once `Current phase` is `Implement`, because
  active `REQ-MAIN-*` lack tags until Gate 9. That failure
  is expected. Do not push until the B3 verify table is
  green.
- A scratch file used to prove a failure is deleted in
  the same step.
- IF a pinned Keystatic release cannot expose Profile or
  Projects controls to the companion panel for draft
  persistence, stop and ask. Do not drop `REQ-MAIN-006`.

### Coordination with `004-blog-brand`

`004-blog-brand` renames the blog display title to
`Abindran Blog` on blog chrome, RSS channel/autodiscovery
title, `WebSite` name, CMS brand, and related surfaces.
This plan coordinates cleanly without blocking either
feature:

- `003` visitor-facing copy that names the blog already
  uses **Abindran Blog** (latest-posts heading and empty
  state). The Blog nav label stays `Blog` with href
  `https://blog.abindran.com`.
- `003` does not change the RSS autodiscovery `title` on
  either homepage. Shipped title stays
  `blog.abindran.com` until `004` lands. The href stays
  `https://blog.abindran.com/rss.xml`.
- `003` does not rename Keystatic `ui.brand.name`. It
  keeps whatever is on `main` at Implement (`Blog CMS`,
  or `Abindran Blog` if `004` merged first).
- Either feature may Implement first. IF `004` merges
  first, A2 leaves the brand string `004` already set.
  IF `003` merges first, `004` still owns the brand
  rename and the Delivered 001/002 string edits.
- No shared file requires a merge-order lock beyond the
  Keystatic path-map edit in A2: `004` may touch
  `ui.brand.name` in the same file; resolve by keeping
  both the repo-root path map and the brand string from
  whichever landed last on `main`.

### Plan-named files

These paths are not restated as new contracts in the
spec; they are the modules pages and scripts call.

| Path | Role |
| --- | --- |
| `apps/main/src/content.config.ts` | Projects collection schema and loader |
| `apps/main/src/lib/projects.ts` | Load, sort, assert projects; empty-state helper |
| `apps/main/src/lib/latest-posts.ts` | `feedCards(loadEntries()).slice(0, 3)` wrapper |
| `apps/main/src/lib/connect.ts` | `sameAs` labels + optional mailto row |
| `apps/main/src/components/PageHeader.astro` | `h1`, theme toggle, Blog nav |
| `apps/main/src/components/Hero.astro` | Bio/intro section |
| `apps/main/src/components/Projects.astro` | Featured projects or empty state |
| `apps/main/src/components/LatestPosts.astro` | Latest three cards or empty state |
| `apps/main/src/components/Connect.astro` | Social/contact or empty state |
| `tests/fixtures/main-projects/` | Project YAML fixtures for unit tests |
| `tests/fixtures/main-profile.json` | Profile fixture with `role` / `email` cases |

Theme helpers stay in `apps/blog/src/lib/theme.ts` and are
imported from main (same cross-app style as `seo.ts`). Do
not relocate unless a step cannot import them without a
new package; IF relocation is required, move to
`packages/` only with owner ask.

### Shared expectations

`apps/main` stays Astro `output: 'static'`. No Cloudflare
adapter. No `/keystatic/` on main. Document title stays
`abindran.com`. Homepage description is profile `bio` when
non-empty and unique across main public pages; otherwise
`abindran.com home page.`.

JSON-LD on the homepage is one script via existing
`JsonLd.astro` and `homeGraph`: `Person` from
`personNode(profile)` (no `email` property, `sameAs` is
https only) and `WebSite` with `name` `abindran.com`.
The Spec prose shows WebSite `url`
`https://abindran.com/` (trailing slash). Shipped
`websiteNode` and `scripts/seo/rules.ts` use the origin
without a trailing slash (`https://abindran.com`). See
[Open questions](#open-questions). Until the owner picks
one shape at Gate 6, Implement does not change
`websiteNode` or the SEO check.

### A1. Profile schema: `role` and `email`

Goal: extend `@abindran/profile` for optional `role` and
`email` without a second profile document. `personNode`
still omits both.

At the start of Gate 8, before other A commits, set
`Current phase: Implement` in `status.md`.

Files:

- Edit `packages/profile/src/index.ts`: extend `Profile`
  with optional `role` and `email`; parse per the spec
  (omit-or-empty ok; non-string fails; email trimmed,
  lower-cased, ≤ 254, regex from the spec). Unknown
  required-shape failures keep prefix
  `blog: profile.json:`.
- Keep committed `packages/profile/profile.json` without
  `role` or `email` keys.
- Create `tests/fixtures/main-profile.json` for later
  tests (may include `role` and `email`).
- Edit existing profile/identity tests only if types or
  parse contracts break; do not add `REQ-MAIN-*` tags yet.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| `pnpm test` | Exit `0` for existing tests |
| `pnpm build` | Exit `0` |
| `pnpm traceability` | Non-zero once phase is Implement. Expected until B3 |

Requirements: `REQ-MAIN-002`, `REQ-MAIN-005`,
`REQ-MAIN-007`, `REQ-MAIN-009`.

Risk and rollback:

- Do not emit JSON-LD `email`. Do not put `email` or
  `role` into `sameAs`.
- Rollback: revert the A1 commit.

### A2. Keystatic repo-root storage, Profile, Projects

Goal: remove GitHub `pathPrefix`, map every collection
path from the repository root (local via
`localBaseDirectory`), add Profile singleton and Projects
collection, preserve CMS SRI / fingerprinting /
trailing-slash / one-tap publish.

Files:

- Edit `apps/blog/keystatic.config.ts`:
  - GitHub storage omits `pathPrefix`.
  - Repo-root path map from the spec for posts, notes,
    series, chapters, uploads, projects, and profile.
  - Singleton `profile` and collection `projects` per the
    spec schemas.
  - Navigation
    `["profile", "projects", "posts", "notes", "series", "chapters"]`.
  - Leave `ui.brand.name` as on `main` (see
    [Coordination with `004-blog-brand`](#coordination-with-004-blog-brand)).
- Create tracked
  `apps/main/src/content/projects/.gitkeep`.
- Add `apps/blog/src/pages/api/keystatic/[...params].ts`
  with `localBaseDirectory` set to the repository root so
  local mode can use the same repo-root paths as GitHub
  (Keystatic rejects `..` and skips symlink dirents).
- Edit `tests/blog/cms-config.test.ts` in this commit so
  it no longer asserts `pathPrefix: "apps/blog"` and does
  assert repo-root paths, `localBaseDirectory`, Profile,
  and Projects. Keep existing SRI / draft / manifest
  assertions that still apply. No `REQ-MAIN-*` tags yet.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| `pnpm test` | Exit `0` including updated `cms-config` |
| `pnpm build` | Exit `0`. Reader dist still has no `/keystatic/` HTML |
| `pnpm --filter @abindran/blog dev -- --host 127.0.0.1 --port 4814` | `/keystatic/` returns 200 or 302; Profile and Projects appear in nav. Then stop |
| Fingerprinted companion assets with `sha384` SRI | Still present on Keystatic HTML |

Requirements: `REQ-MAIN-006`, `REQ-MAIN-007`.

Risk and rollback:

- Keystatic local mode rejects `..` segments and skips
  symlink dirents. Set `localBaseDirectory` to the repo
  root and use one repo-root path map for local and GitHub.
- Rollback: revert the A2 commit.

### A3. Projects content collection and assertions

Goal: Astro content collection under
`apps/main/src/content/projects/` with build-time
asserts and empty published list support.

Files:

- Create `apps/main/src/content.config.ts` with the
  project schema from the spec.
- Create `apps/main/src/lib/projects.ts`: load published
  (non-draft) projects, sort by `order` ascending then
  slug ascending, assert duplicate order / invalid link /
  empty links with `main: <file>: <reason>`.
- Wire the assert into `apps/main` `astro.config.mjs` on
  `dev`/`build` the same way blog uses `assertEntries`.
- Create fixture YAMLs under
  `tests/fixtures/main-projects/` for later tests (two
  published projects and one draft).

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm build` | Exit `0` with empty projects dir |
| Scratch duplicate `order`, then build | Non-zero, `main: <file>: duplicate order`. Then restore |
| `git diff -- SDD/design` | Empty |

Requirements: `REQ-MAIN-003`, `REQ-MAIN-007`.

Risk and rollback:

- Rollback: revert the A3 commit.

### A4. Homepage sections

Goal: four core sections in order after the header: bio
and intro, featured projects, latest posts, connect.

Files:

- Create `apps/main/src/lib/latest-posts.ts` importing
  `loadEntries` / `feedCards` from
  `apps/blog/src/lib/entries.ts`, honoring
  `BLOG_CONTENT_ROOT`, returning
  `feedCards(...).slice(0, 3)`.
- Create `apps/main/src/lib/connect.ts` for accessible
  labels from hostnames and optional `mailto:` Email row.
- Create `PageHeader.astro`, `Hero.astro`,
  `Projects.astro`, `LatestPosts.astro`,
  `Connect.astro`.
- Edit `apps/main/src/pages/index.astro` to compose them
  in spec order. Empty states use the exact strings from
  the spec. Series cards omit chapter count.
- Select the homepage meta description inline in
  `index.astro` (or a small `apps/main` helper): profile
  `bio` when non-empty and unique across main public
  pages; otherwise `abindran.com home page.`. Do not call
  blog `homeDescription` as shipped (it hardcodes the blog
  fallback).
- Keep Blog nav text `Blog` and href
  `https://blog.abindran.com`. Latest-posts heading
  `Latest from Abindran Blog`.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm build` | Exit `0` |
| Built `apps/main/dist/index.html` | Four sections in order; Blog nav; empty projects and connect copy when profile/projects empty; latest posts empty state when blog content empty |
| `BLOG_CONTENT_ROOT=tests/fixtures/blog-content pnpm --filter @abindran/main build` (or equivalent env on the main build) | At most three cards; fixture series/post/note order and `blog.abindran.com` links |
| `pnpm seo:check` | May stay green for meta; theme INP on main still absent until A5/A6 |

Requirements: `REQ-MAIN-001` through `REQ-MAIN-005`,
`REQ-MAIN-008`, `REQ-MAIN-009`.

Risk and rollback:

- Cross-app import of `entries.ts` must not pull Keystatic
  or React into the main reader graph. IF the import graph
  pulls CMS code, stop and ask; do not raise the JS budget.
- Rollback: revert the A4 commit.

### A5. Theme toggle and main theme CSS

Goal: persisted dark/light toggle matching Abindran Blog.

Files:

- Edit `apps/main/src/layouts/BaseLayout.astro`: inline
  head script for `localStorage` key `theme` (only
  `light`/`dark`), same pattern as blog.
- Edit `PageHeader.astro`: theme `button` with accessible
  names from `themeLabel`; click writes via
  `toggledTheme` / `activeTheme` from
  `apps/blog/src/lib/theme.ts`.
- Edit `apps/main/src/styles/theme.css` for `data-theme`
  light/dark surfaces on header, links, and body using
  generated custom properties only. Touch targets use
  `var(--spacing-touch)`. Content measure uses the
  `content` token.
- Do not add hard-coded colors.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm lint:styles`, `pnpm lint:design-values`, `pnpm design:lint`, `pnpm design:drift`, `pnpm tokens:check` | Exit `0` |
| `pnpm build` | Exit `0`. Home HTML has theme button `Use light mode` or `Use dark mode` |
| Search `apps/main/src` for hex / `rgb(` / `hsl(` | No match |
| `git diff -- SDD/design` | Empty |

Requirements: `REQ-MAIN-011`, `REQ-MAIN-012`.

Risk and rollback:

- Rollback: revert the A5 commit.

### A6. SEO crawl INP on main

Goal: once the toggle exists, SEO crawl samples theme
click INP on `https://abindran.com` and the SEO rules
enforce that sample the same way they do for the blog.

Files:

- Edit `automation/seo/crawl.ts`: set `clickTheme` true
  for `https://abindran.com`, and include `inp` on main
  page records (mirror the blog branch).
- Edit `scripts/seo/rules.ts`: enforce `SEO_CWV_INP` for
  `https://abindran.com` pages that carry `inp` (today the
  check is gated to the blog origin only). Keep the 200 ms
  cap. Update `tests/seo/rules.test.ts` so existing 001
  fixtures stay exact and a main page missing INP fails.
- Update any unit/config tests that assert the prior
  "main has no INP" behavior.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm seo:check` | Exit `0`. Main homepage has LCP, CLS, and INP samples inside caps |
| Scratch: remove meta description on main home, then `pnpm seo:check` | Non-zero for that route. Then restore |

Requirements: `REQ-MAIN-010`, `REQ-MAIN-012`.

Risk and rollback:

- Lab caps stay hard failures. Do not raise them.
- Rollback: revert the A6 commit.

### A7. CMS draft persistence for Profile and Projects

Goal: mount companion tools on Profile and Projects
routes; persist `MainDraftRecord` fields.

Files:

- Extend `apps/blog/src/cms/drafts.ts` types and helpers
  so Profile/Projects records carry the
  `MainDraftRecord` fields from the spec while existing
  post/note/chapter drafts keep working.
- Edit the companion source that builds
  `apps/blog/public/cms.js` (and regenerate fingerprinted
  CMS assets via the existing sync path) so
  `[data-cms-tools]` mounts on Profile singleton routes
  and Projects create/item routes; capture/restore the
  accessible names listed in the spec; 300ms debounce;
  IndexedDB then localStorage; `Discard draft`; clear on
  Publish. Database `abindran-cms`, store `drafts`, keys
  unchanged.
- Series routes stay without companion tools.
- Preserve SRI hashes after asset sync.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm build` | Exit `0` |
| Keystatic HTML | Companion CSS/JS still fingerprinted with `sha384` |
| `pnpm --filter @abindran/blog dev -- --host 127.0.0.1 --port 4814` | Profile and Projects editor routes show `[data-cms-tools]`. Then stop |

Requirements: `REQ-MAIN-006`.

Risk and rollback:

- IF Keystatic cannot expose the named controls, stop and
  ask.
- Rollback: revert the A7 commit.

### Gate 9 tests (B1–B3)

Create the files in the
[traceability matrix](spec.md#traceability-matrix).
Vitest names include `[REQ-...]`. Playwright tests carry
`@REQ-...`. Playwright under `automation/main/` runs on
`desktop-chromium` and `iphone-webkit`. SEO specs stay in
the `seo` project.

| Step | IDs | Files |
| --- | --- | --- |
| B1 | `REQ-MAIN-001`–`005`, `REQ-MAIN-012` | `tests/main/home.test.ts`, `hero.test.ts`, `projects.test.ts`, `latest-posts.test.ts`, `connect.test.ts`, `theme.test.ts`, `tests/profile/email.test.ts`, `automation/main/home.spec.ts`, `automation/main/theme.spec.ts` |
| B2 | `REQ-MAIN-006`, `REQ-MAIN-007` | Extend `tests/blog/cms-config.test.ts`, `tests/profile/parse.test.ts`; create `automation/main/cms-main.spec.ts`; add at least one `@REQ-MAIN-006` Playwright case in `automation/blog/cms.spec.ts` (shared CMS non-regression: SRI / draft / one-tap) in addition to `cms-main.spec.ts` |
| B3 | `REQ-MAIN-008`–`011` | `tests/seo/main-rules.test.ts`; extend `tests/styles/design-values.test.ts`, `tests/blog/identity.test.ts`; rely on `automation/seo/seo.spec.ts` and `automation/blog/identity.spec.ts` with the matrix tags |

`REQ-MAIN-007` has no Playwright file. `REQ-MAIN-011` has
no Playwright file. `cms-main.spec.ts` covers Profile and
Projects draft restore and one-tap publish on
`desktop-chromium` and `iphone-webkit` at
`http://127.0.0.1:4814/keystatic/`, with scratch slugs that
include the project name, and deletes scratch files.

Existing `automation/main/home.spec.ts` keeps
`@REQ-HAR-001` / `@REQ-HAR-006` / `@REQ-HAR-007` and gains
the `REQ-MAIN-001`/`002`/`003`/`004`/`005` coverage the
matrix assigns without dropping harness tags.

#### B3 verify

| Command | Expected |
| --- | --- |
| `pnpm install --frozen-lockfile` | Exit `0` |
| `pnpm tokens:check`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm lint:styles`, `pnpm lint:design-values`, `pnpm design:lint`, `pnpm design:drift` | Exit `0` |
| `pnpm test:coverage` | Exit `0` at or above 90 percent on `scripts/**/*.ts` |
| `pnpm build`, then `pnpm e2e` | Exit `0` on `desktop-chromium` and `iphone-webkit` |
| `pnpm seo:check` | Exit `0`. Main INP sampled. Lab caps hold |
| `pnpm traceability` | Exit `0`. Every `REQ-MAIN-*` has ≥ 1 tagged test |
| `git diff -- SDD/design` | Empty |

### After Gate 9

- Gate 10. Fresh-context code review, per
  [review](../../_shared/skills/review/SKILL.md). Findings
  go in [status](status.md). The author does not review.
- Gate 11. With verdict Pass, open the feature pull
  request per [git](../../_shared/skills/git/SKILL.md).
  List owner-only steps. `CI / ci-pass` must be green.
- Gate 12 Deliver. After the feature merges, move
  `spec.md`, `plan.md`, `tasks.md`, and `status.md` from
  `SDD/prd/003-main-site/` to
  `SDD/specs/003-main-site/`, set spec `status:
  Delivered`, and leave the PRD under `SDD/prd/` as
  `Delivered` without further PRD edits. IF the owner
  merges before that move, follow "Merge before cleanup"
  in [git](../../_shared/skills/git/SKILL.md).

## Owner-only

The agent lists these and does not work around them.

- Approve this plan at Gate 6.
- Decide Open question 1 (WebSite JSON-LD `url` trailing
  slash vs shipped origin) when approving the plan.
- Squash-merge the docs plan PR and later the feature PR.
  The agent does not merge.
- Supply bio, role, email, `sameAs`, and featured project
  content for the first publish.
- Complete parallel `004-blog-brand` so RSS autodiscovery
  titles and blog chrome share the Abindran Blog display
  name.
- Start the release workflow after CMS publishes so live
  `abindran.com` updates.
- Squash-only merge, with the pull request title as the
  squash commit message.
- Repository settings already required by feature 001:
  `CI / ci-pass` as a required check.

## Traceability summary

| REQ | Gate 8 | Gate 9 |
| --- | --- | --- |
| `REQ-MAIN-001` | A4 | B1 |
| `REQ-MAIN-002` | A1, A4 | B1 |
| `REQ-MAIN-003` | A3, A4 | B1 |
| `REQ-MAIN-004` | A4 | B1 |
| `REQ-MAIN-005` | A1, A4 | B1 |
| `REQ-MAIN-006` | A2, A7 | B2 |
| `REQ-MAIN-007` | A1, A2, A3 | B2 |
| `REQ-MAIN-008` | A4 | B3 |
| `REQ-MAIN-009` | A1, A4 | B3 |
| `REQ-MAIN-010` | A6 | B3 |
| `REQ-MAIN-011` | A5 | B3 |
| `REQ-MAIN-012` | A5, A6 | B1 |

## Open questions

1. **WebSite JSON-LD `url` trailing slash.** The approved
   Spec shows `https://abindran.com/`. Shipped
   `websiteNode` and the SEO JSON-LD check use
   `https://abindran.com` (no trailing slash). Which
   shape should Implement lock?
   - **Recommended default:** Keep the shipped origin
     without a trailing slash, and treat the Spec sample
     as prose to align at Deliver (same URL-rule origin
     shape the SEO checker already asserts). Alternative:
     change `websiteNode`, call sites, identity tests, and
     SEO checks to the trailing-slash form in the same
     Implement commit.

Gate 2 and Gate 4 closed their defaults. This is the only
new plan question; the agent does not pick unilaterally.

## Risks

- Keystatic local mode rejects `..` path segments and skips
  symlink dirents; `localBaseDirectory` must be the repo
  root so Profile and Projects share one path map with
  GitHub (not a second content copy).
- Companion-panel field capture for Profile/Projects may
  not match Keystatic's accessible names; stop and ask.
- Cross-app `entries.ts` import must not inflate main's
  same-origin JS over the 20 KiB gzip cap.
- Lab INP on main can flake; caps stay. A miss stops for
  the owner.
- Parallel `004-blog-brand` may edit
  `apps/blog/keystatic.config.ts` brand string in the same
  window as A2; keep the repo-root path map and the latest
  brand string from `main`.
- WebSite JSON-LD `url` slash conflict stays owner-gated
  (Open question 1). Implement does not change
  `websiteNode` until Gate 6 settles it.
- Traceability is red from Implement until B3. Do not
  push early.

`status` values and transitions: [workflow](../../_shared/workflow.md).
