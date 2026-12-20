---
status: Delivered
supersedes: []
---

# PRD: Main site (`abindran.com`)

## Problem

`001-harness-and-ci` and `002-blog-v1` shipped the monorepo,
design tokens, SEO gate, Abindran Blog at
`blog.abindran.com`, shared `@abindran/profile`, and the
Keystatic CMS at `/keystatic/`. `apps/main` at
`abindran.com` is still a thin placeholder: a title, a Blog
nav link, and shared identity tags. The owner has no
editorial homepage for bio, featured projects, latest
Abindran Blog posts, or social and contact links, and no
way to edit that main-site content from the existing CMS
on desktop or iPhone Safari.

## Users

- **The owner (author)**, who edits bio and intro copy,
  curated featured projects, and social and contact links
  through Keystatic at `blog.abindran.com/keystatic/` from a
  laptop/desktop and from iPhone mobile Safari, then
  publishes so GitHub commits trigger clean rebuilds.
- **Visitors**, who land on `abindran.com` to learn who the
  owner is, scan featured projects, read recent Abindran
  Blog posts, and follow social or contact links on desktop
  or mobile.
- **Search engines**, which index pre-rendered semantic HTML,
  canonical URLs, complete meta/OG/Twitter tags, and a
  `Person` / `WebSite` JSON-LD graph for `abindran.com`.

## Goals

Deliver the personal site at `abindran.com` (`apps/main`)
and CMS editing for its editable content through the
existing Keystatic surface. Tools and platform choices live
in [tech stack](../../project/tech-stack.md). Principles
live in [constitution](../../project/constitution.md).
Domain terms live in [glossary](../../project/glossary.md).
Visual tokens live in [DESIGN.md](../../design/DESIGN.md).
Do not restate those files.

- Editorial homepage with four core sections — bio and
  intro, featured projects, latest Abindran Blog posts, and
  social and contact links: `REQ-MAIN-001` through
  `REQ-MAIN-005`.
- Keystatic CMS editing of all editable `abindran.com`
  content at `blog.abindran.com/keystatic/` on desktop and
  iPhone Safari, committing to GitHub with clean rebuilds
  while preserving security, SRI, and the single-source
  profile architecture: `REQ-MAIN-006`, `REQ-MAIN-007`.
- Non-negotiable SEO for `apps/main` (pre-rendered semantic
  HTML, canonical URLs, meta/OG/Twitter, `Person`/`WebSite`
  JSON-LD, sitemap, robots, Core Web Vitals, CI SEO checks):
  `REQ-MAIN-008` through `REQ-MAIN-010`.
- Strict design-token discipline for `apps/main` with light
  and dark mode parity, a persisted dark/light toggle, and
  no invented visual tokens: `REQ-MAIN-011`,
  `REQ-MAIN-012`.

## Non-goals

- Replacing or forking the Keystatic CMS onto `abindran.com`.
  Editable main-site content is managed at
  `blog.abindran.com/keystatic/`.
- Building a second blog, feed, comments, newsletter,
  analytics, or cross-posting surface on `apps/main`. Those
  stay on Abindran Blog (`blog.abindran.com`).
- Inventing visual token values. Tokens stay
  owner-supplied in `SDD/design/tokens/tokens.json` and
  `SDD/design/DESIGN.md`.
- Multi-author roles, visitor accounts, or a project CMS
  beyond a curated featured-projects list.
- Changing Cloudflare Pages project names, release tagging,
  or the squash-merge git rules.

## Owner-only

The agent MUST list these and MUST NEVER work around them.

- Approving this PRD (Gate 2), the Gate 3 spec, and the Gate 5
  plan, and squash-merging pull requests.
- Supplying and refining visual token values in
  `SDD/design/tokens/tokens.json` and `SDD/design/DESIGN.md`.
- Supplying the owner's bio and intro copy, featured project
  entries, and social and contact link values for the first
  publish.
- Completing the parallel Abindran Blog display-title rename
  on `blog.abindran.com` (site chrome, RSS title, and
  `WebSite` name) so both sites use the same public name.
- Connecting Cloudflare Pages secrets and deciding whether a
  CMS publish of main-site content should wait for the
  existing release-tag deploy or use another deploy path.
- Squash-only merge, with the pull request title as the
  squash commit message. Follow
  [git](../../_shared/skills/git/SKILL.md).

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).

### REQ-MAIN-001

The system shall render the `abindran.com` homepage as one
pre-rendered editorial page with four core sections in this
order: bio and intro, featured projects, latest posts from
Abindran Blog, and social and contact links. The page shall
keep a Blog navigation link to `https://blog.abindran.com`
and shall label that blog as Abindran Blog in visitor-facing
copy.

- Given a built `apps/main` homepage
- When a visitor opens `https://abindran.com/`
- Then the page shows the four sections in that order, a Blog
  nav link to `https://blog.abindran.com`, and visitor-facing
  copy that names the blog Abindran Blog

### REQ-MAIN-002

The system shall render a bio and intro section as a clean
editorial hero that displays the owner's name or display
identity, an optional CMS-managed role or focus line, and
introduction copy from the single shared profile plus any
CMS-managed intro fields, using design tokens only (Inter +
JetBrains Mono, light and dark parity, `content` measure,
`touch` targets). The role or focus line shall be an editable
main-site field managed through Keystatic with the other
`REQ-MAIN-006` fields. IF the role or focus line is empty,
THEN the hero shall omit that line without leaving a blank
heading gap.

- Given a non-empty profile name, a non-empty role or focus
  line, and non-empty intro copy
- When a visitor loads `https://abindran.com/`
- Then the bio and intro section is the first content section,
  shows the name, role or focus line, and intro copy, and
  stays within the editorial measure without hard-coded
  visual values

- Given a non-empty profile name and intro copy and an empty
  role or focus line
- When a visitor loads `https://abindran.com/`
- Then the hero shows the name and intro copy and omits the
  role or focus line without a blank gap

### REQ-MAIN-003

The system shall render a featured projects section from a
CMS-managed curated list. Each project shall show a title,
description, tags or stack labels, and one or more links. IF
the curated list is empty, THEN the system shall show a clear
empty state that names the missing content without layout
breakage.

- Given two featured projects with titles, descriptions, tags,
  and links
- When a visitor opens the featured projects section
- Then both projects appear with that metadata and working
  links, in the curated order

- Given zero featured projects
- When a visitor opens the featured projects section
- Then a clear empty state explains that no projects are
  listed yet and the rest of the page remains usable

### REQ-MAIN-004

The system shall surface the latest published Posts, Notes,
and Series entries from the monorepo's Abindran Blog content
onto `abindran.com`, using the same reverse-chronological
feed ordering rules as `002-blog-v1`, capped at three entries
unless the Gate 2 decision changes that count. Each entry
shall show title, type badge, date, short summary when
available, and a link to its canonical URL on
`https://blog.abindran.com/...`. IF no published entries
exist, THEN the system shall show a graceful empty state that
points the visitor to Abindran Blog without errors.

- Given five published Abindran Blog entries of mixed types
- When a visitor opens the latest posts section on
  `abindran.com`
- Then at most the three newest feed entries appear with
  badge, title, date, summary when present, and links to
  their `blog.abindran.com` canonical URLs, in
  `002-blog-v1` feed order

- Given no published Abindran Blog entries
- When a visitor opens the latest posts section
- Then a clear empty state names Abindran Blog and offers a
  link to `https://blog.abindran.com/`, with no runtime errors

### REQ-MAIN-005

The system shall render social and contact links from the
shared profile `sameAs` list and any CMS-managed contact
fields (including email when configured), with accessible
labels, `touch`-sized hit targets, and outbound links that
open the correct destinations. IF no social or contact links
are configured, THEN the system shall omit the link list
cleanly or show a clear empty state without broken anchors.

- Given profile `sameAs` URLs for GitHub, X, and LinkedIn and
  a configured email contact
- When a visitor opens the social and contact section
- Then each link is labeled, meets the minimum touch target,
  and navigates to the correct https or mailto destination

- Given an empty `sameAs` list and no email contact
- When a visitor opens that section
- Then the page does not render broken empty anchors and
  either omits the list or shows a clear empty state

### REQ-MAIN-006

The system shall let the owner create, edit, and publish all
editable `abindran.com` content — bio and intro fields
(including the optional role or focus line), featured
projects, and social and contact links — through the
existing Keystatic CMS at
`https://blog.abindran.com/keystatic/` on both laptop/desktop
browsers and iPhone mobile Safari, with a responsive,
touch-friendly, PWA/home-screen-friendly layout that
preserves the shipped CMS security, fingerprinted asset, and
SRI behavior from `002-blog-v1`, and that keeps the
constitution's draft-persistence and one-tap publish
invariants for that same CMS workflow.

- Given the owner opens `/keystatic/` on desktop Chromium or
  on iPhone WebKit
- When the owner edits a featured project, bio and intro
  fields (including role or focus), and social or contact
  links, reloads before publishing, then activates publish
  once
- Then the CMS restores the draft after reload, accepts the
  edits from touch or pointer input without horizontal
  overflow, publishes on one tap or click with no secondary
  confirmation dialog, and keeps existing CMS shell SRI and
  security controls intact

### REQ-MAIN-007

WHEN the owner publishes editable `abindran.com` content from
Keystatic, the system shall commit those changes to the
GitHub repository so CI and the static build rebuild cleanly,
and shall keep `packages/profile/profile.json` (via
`@abindran/profile`) as the single source of truth for shared
Person identity fields used by both `apps/main` and
`apps/blog`. The system shall NEVER duplicate competing
profile documents that diverge between the two apps.

- Given the owner publishes an updated bio and a new featured
  project from `/keystatic/`
- When GitHub receives the commit and `pnpm build` runs
- Then `apps/main` reflects the new bio and project, both apps
  still read shared Person identity from `@abindran/profile`,
  and the build exits successfully

### REQ-MAIN-008

The system shall pre-render semantic HTML for every public
`apps/main` route with exactly one trailing-slash canonical
URL, a unique non-empty `<title>` and meta description,
complete OpenGraph and Twitter Card tags, and a resolvable
build-time OpenGraph image, consistent with the project SEO
rules and `trailingSlash: 'always'`.

- Given a built `apps/main` output
- When an SEO checker inspects the homepage
- Then the HTML contains a trailing-slash canonical URL,
  non-empty unique title and description, OpenGraph/Twitter
  metadata, and a resolvable OG image

### REQ-MAIN-009

The system shall emit valid JSON-LD `Person` and `WebSite`
structured data on the `abindran.com` homepage from the
shared profile, and shall generate `/sitemap.xml` and
`/robots.txt` for `apps/main` with canonical
`https://abindran.com` URLs. The homepage shall keep RSS
autodiscovery pointing at
`https://blog.abindran.com/rss.xml`.

- Given a built `apps/main` homepage with a committed profile
- When a validator inspects the HTML, `/sitemap.xml`, and
  `/robots.txt`
- Then the JSON-LD graph parses with `Person` and `WebSite`
  nodes, `/sitemap.xml` lists indexable main routes,
  `/robots.txt` references the sitemap, and the homepage
  includes the Abindran Blog RSS autodiscovery link

### REQ-MAIN-010

WHEN CI or `pnpm seo:check` runs, the system shall validate
public `apps/main` routes against the project's SEO rules
(canonical URLs, meta/OG/Twitter tags, OG image presence,
JSON-LD validity, sitemap parity, and Core Web Vitals /
static asset budgets). IF any `apps/main` route violates an
SEO rule, THEN CI shall fail.

- Given an `apps/main` page missing a meta description or
  carrying a non-canonical URL
- When `pnpm seo:check` runs
- Then the check exits non-zero and reports the failing route
  and violated rule

### REQ-MAIN-011

The system shall style `apps/main` exclusively with generated
CSS custom properties and Tailwind theme keys from
`SDD/design/tokens/tokens.json`, including Inter and
JetBrains Mono, light and dark mode parity, the `content`
measure, and `touch` minimum targets, introducing zero
invented or hard-coded visual token values.

- Given owner-supplied tokens in `SDD/design/tokens/tokens.json`
- When Stylelint, `pnpm lint:design-values`, `pnpm design:lint`,
  and `pnpm design:drift` run against `003-main-site` styles
- Then all design checks pass with zero hard-coded or
  agent-invented visual values, and light and dark surfaces
  both render from those tokens

### REQ-MAIN-012

The system shall provide a dark and light mode toggle on
`abindran.com` that defaults to the visitor's system
`prefers-color-scheme`, persists an explicit toggle choice
across page reloads, and applies theme changes exclusively
through generated design tokens without hard-coded color
values, matching the Abindran Blog toggle behavior.

- Given a visitor whose system preference is dark mode
- When the visitor loads `abindran.com`, toggles to light
  mode, and reloads the page
- Then the initial load respects dark mode, the toggle
  switches to light mode, and light mode remains active
  after reload

## Out of scope

- Hosting a separate CMS on `abindran.com` or moving
  `/keystatic/` off `blog.abindran.com`.
- Re-implementing Abindran Blog reading features (search,
  comments, sandboxes, newsletter, D1 analytics) on
  `apps/main`.
- A full project portfolio CMS with case-study pages beyond
  the curated featured-projects list on the homepage.
- Reader accounts, authentication walls, or paid offerings.
- Inventing new visual tokens or a second brand system.
- Changing the release-tag deploy rules in
  [git](../../_shared/skills/git/SKILL.md) unless the owner
  decides otherwise at Gate 2.

## Open questions

1. **Keystatic storage root for main-site content:** Should
   production GitHub storage widen from
   `pathPrefix: "apps/blog"` to the repo root (with blog
   collection paths updated to `apps/blog/...`) so Keystatic
   can edit `packages/profile/profile.json` and
   `apps/main` content paths while keeping one CMS, or keep
   `pathPrefix: "apps/blog"` and place main-site editable
   files under that prefix with a build-time sync into
   `@abindran/profile`?
   - **Recommended default:** Widen storage to the repo root
     and keep `@abindran/profile` as the only profile file
     both apps import. Update existing blog collection paths
     accordingly. Preserve CMS SRI, fingerprinting, and
     trailing-slash security behavior.
2. **Featured projects content location:** Should featured
   projects live as a Keystatic collection under
   `apps/main/src/content/projects/` (or equivalent) that
   only `apps/main` reads, or as a shared workspace package?
   - **Recommended default:** A Keystatic collection under
     `apps/main` content that only `apps/main` consumes.
3. **Latest posts count and types:** `REQ-MAIN-004` defaults
   to the latest 3 published feed entries across Posts,
   Notes, and Series using `002-blog-v1` ordering. Should
   Gate 2 keep that count, or pick another number?
   - **Recommended default:** Keep 3.
4. **Contact email field:** Profile `sameAs` today allows
   only absolute `https://` URLs. Should email live as a
   separate CMS/profile field (mailto), or only as a public
   https contact page URL inside `sameAs`?
   - **Recommended default:** Add an optional email field
     beside `sameAs` in the shared profile schema, rendered
     as a mailto link on `abindran.com`, and omit it from
     JSON-LD `sameAs`.
5. **CMS publish vs live deploy:** When Keystatic publishes
   main-site content to GitHub, should the live
   `abindran.com` update wait for the existing release-tag
   deploy workflow (same as blog publish in `002-blog-v1`),
   or should this feature add an automatic Cloudflare Pages
   rebuild on those commits?
   - **Recommended default:** Keep the existing release-tag
     deploy. CMS publish commits to `main`; the next owner
     release deploys both apps. CI still rebuilds and
     validates on every pull request and on `main`.
6. **Dark/light toggle on `apps/main`:** `REQ-MAIN-012`
   adds the persisted dark/light toggle. Should Gate 2 keep
   that, or keep system preference only?
   - **Recommended default:** Keep `REQ-MAIN-012` (persisted
     toggle matching Abindran Blog).

## Changes

- `REQ-MAIN-001` added. Four-section `abindran.com` homepage
  with Abindran Blog naming and Blog nav link.
- `REQ-MAIN-002` added. Editorial bio and intro hero from
  shared profile / CMS intro fields.
- `REQ-MAIN-003` added. CMS-managed featured projects with
  empty state.
- `REQ-MAIN-004` added. Latest Abindran Blog posts on the
  main site with canonical blog links and empty state.
- `REQ-MAIN-005` added. Social and contact links with touch
  targets and empty/omit behavior.
- `REQ-MAIN-006` added. Keystatic editing of main-site
  content at `blog.abindran.com/keystatic/` on desktop and
  iPhone Safari without regressing CMS security/SRI.
- `REQ-MAIN-007` added. Publish commits to GitHub with clean
  rebuilds and single-source `@abindran/profile` identity.
- `REQ-MAIN-008` added. Pre-rendered SEO tags, trailing-slash
  canonical URLs, and OG images for `apps/main`.
- `REQ-MAIN-009` added. `Person`/`WebSite` JSON-LD, sitemap,
  robots, and Abindran Blog RSS autodiscovery on main.
- `REQ-MAIN-010` added. CI / `pnpm seo:check` coverage for
  `apps/main` SEO and Core Web Vitals rules.
- `REQ-MAIN-011` added. Design-token discipline for
  `apps/main` with light/dark parity and no invented tokens.
- `REQ-MAIN-012` added. Persisted dark/light toggle on
  `abindran.com` matching Abindran Blog behavior.

Status, shipped specs, and append-only PRDs:
[workflow](../../_shared/workflow.md).
