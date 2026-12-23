---
status: Delivered
---

# Spec: Main site (`abindran.com`)

Gate 3 Spec under `SDD/prd/003-main-site/` until Gate 12
Deliver moves it to `SDD/specs/003-main-site/` (same path
rule as `002-blog-v1`). Follow
[workflow](../../_shared/workflow.md). Do not write production
code from this draft until Gate 6 plan approval and later
implementation gates.

## Source PRD

[PRD 003 Main site](prd.md), `status: Approved`. The
owner's Gate 2 words were "Approved". The owner's Gate 4
words were "Approve 003 spec, merge PR #20 once CI passes,
and start Gate 5 plan". See [status](status.md).

Tools come from [tech stack](../../project/tech-stack.md).
Principles come from
[constitution](../../project/constitution.md). Design values
come from [design source](../../design/README.md). Domain
terms come from [glossary](../../project/glossary.md). The
harness contracts come from
[001 spec](../../specs/001-harness-and-ci/spec.md).
Abindran Blog feed, CMS, SEO, and theme contracts come from
[002 spec](../../specs/002-blog-v1/spec.md). This spec does
not restate those files. Where this spec names a 001 or 002
delta, the delta is explicit.

## Decisions

The Gate 2 approval accepted six defaults. This spec is
written to them, plus one Spec decision that reconciles the
PRD's Tailwind wording with shipped `002-blog-v1`.

1. **Keystatic storage root.** Production GitHub storage
   omits `pathPrefix` (repo root). Keystatic edits
   `packages/profile/profile.json` and `apps/main` content
   directly. Blog collection paths become repo-root paths
   under `apps/blog/...`. `@abindran/profile` stays the only
   profile both apps import. CMS SRI, fingerprinting, and
   trailing-slash security from `002-blog-v1` stay.
2. **Featured projects location.** A Keystatic collection
   under `apps/main/src/content/projects/` that only
   `apps/main` consumes.
3. **Latest posts count.** At most three newest
   `002-blog-v1` feed cards across Posts, Notes, and Series
   (`feedCards(...).slice(0, 3)`). Fewer than three when the
   feed has fewer published cards; zero shows the empty
   state.
4. **Contact email.** Optional `email` beside `sameAs` in
   `@abindran/profile`. Rendered as `mailto:` on
   `abindran.com`. Omitted from JSON-LD `sameAs` and from
   any JSON-LD `email` property in this feature.
5. **Deploy.** CMS publish commits to `main`. Live
   `abindran.com` and `blog.abindran.com` update on the next
   owner release-tag deploy. CI still rebuilds and validates
   on every pull request and on `main`.
6. **Theme toggle.** `REQ-MAIN-012` persisted dark/light
   toggle on `abindran.com`, matching Abindran Blog.
7. **No Tailwind.** This feature does not install Tailwind.
   `apps/main` styles use generated CSS custom properties
   only, matching shipped `002-blog-v1` / `REQ-DES-001`.
   PRD wording that names Tailwind theme keys does not add
   a Tailwind dependency here.

## Conventions

- Inherit the 001 and 002 conventions: exact dependency
  versions, `workspace:*` only for workspace packages, no
  inline comments, TSDoc on exports only, commands from the
  repository root, and a failing check that exits non-zero.
- A main-site content or build failure that this spec names
  writes one stderr line `main: <location>: <reason>` and
  exits non-zero.
- New SEO failures use the 001 SEO failure line and the
  codes already named in `002-blog-v1`. They stay sorted by
  code with the existing codes.
- Playwright projects stay `desktop-chromium`,
  `iphone-webkit` (`devices['iPhone 15']`), and `seo`.
  Main-site tests live under `automation/main/` so both
  browser projects run them.
- `apps/main` keeps document title `abindran.com`. The Blog
  nav link stays `a[href="https://blog.abindran.com"]` with
  visible text `Blog`. `REQ-HAR-001` continues to assert
  that href. Visitor-facing copy that names the blog uses
  the display brand **Abindran Blog** (see parallel
  `004-blog-brand`); the nav label stays `Blog`.
- Homepage meta description is the profile `bio` when it is
  non-empty and unique across `apps/main` public pages;
  otherwise `abindran.com home page.`
- This feature does not install Tailwind. Styles use
  generated custom properties from
  `@abindran/design-tokens` only, matching shipped
  `002-blog-v1` / `REQ-DES-001`.

## Routing

Astro 5 `output: 'static'` stays on `apps/main`.
`trailingSlash: 'always'` and `build.format: 'directory'`
stay. `apps/main` has no Cloudflare adapter and no
on-demand route. `apps/blog` keeps its adapter and
Keystatic on-demand routes from `002-blog-v1`.

### Static routes (`apps/main`)

| URL | Source |
| --- | --- |
| `/` | `apps/main/src/pages/index.astro` |
| `/sitemap.xml` | existing endpoint, unchanged contract except escaping already shipped |
| `/robots.txt` | existing endpoint, 001 body |
| `/og/home.png` | build-time file in `apps/main/public/og/` |

No other public HTML routes ship in this feature. A future
project detail page is out of scope.

## URL rule

The 001 URL rule still applies on `abindran.com`.

- A page URL is `https://abindran.com` plus a path that ends
  in `/`, with no query and no fragment.
- Canonical, sitemap `<loc>`, `og:url`, and JSON-LD page
  URLs use that rule.
- Latest-post cards link to
  `https://blog.abindran.com` plus the blog entry path from
  `002-blog-v1` (`/posts/<slug>/`, `/notes/<slug>/`, or
  `/series/<slug>/`), each ending in `/`.

## Page metadata

| Path | Title | Description |
| --- | --- | --- |
| `/` | `abindran.com` | profile `bio` when non-empty and unique, otherwise `abindran.com home page.` |

Every public main HTML page emits the OG and Twitter tags
from `002-blog-v1` [OG images](../../specs/002-blog-v1/spec.md#og-images),
with origin `https://abindran.com`. The homepage
`og:type` is `website`. The RSS autodiscovery link href
stays `https://blog.abindran.com/rss.xml`. The shipped
`002-blog-v1` autodiscovery `title` is still
`blog.abindran.com` until `004-blog-brand` lands:

```
<link rel="alternate" type="application/rss+xml" title="blog.abindran.com" href="https://blog.abindran.com/rss.xml" />
```

This feature does not regress the href. After `004` merges,
both homepages use `title="Abindran Blog"`.

## Architecture

```
packages/profile/profile.json  ←── Keystatic singleton (repo-root GitHub storage)
        │
        ▼
 @abindran/profile  ──► apps/main (Person, hero, social)
                   ──► apps/blog (Person, bio, sameAs)

apps/main/src/content/projects/*.yaml  ←── Keystatic collection
        │
        ▼
 apps/main homepage featured-projects section

apps/blog/src/content/{posts,notes,series,chapters}
        │
        ▼
 feedCards(loadEntries())  ──► apps/main latest-posts (slice 0..3)
                           ──► apps/blog homepage feed (unchanged)

apps/blog/keystatic.config.ts  ──► /keystatic/ on blog.abindran.com
```

`apps/main` stays static. It never hosts `/keystatic/`.
Editable main-site content is authored only at
`https://blog.abindran.com/keystatic/`.

## Profile schema

`packages/profile/profile.json` remains the only profile
file. Both apps depend on `@abindran/profile` with
`workspace:*`. `BLOG_PROFILE` override behavior from
`002-blog-v1` stays.

| Field | Contract |
| --- | --- |
| `name` | string, 1–80 characters (unchanged) |
| `bio` | string, 0–280 characters (unchanged). The only intro/copy field on the main hero. There is no separate intro field |
| `role` | optional string, 0–120 characters. Absent or `""` omits the role line. Keystatic label: `Role or focus` |
| `sameAs` | 0–8 absolute `https://` URLs (unchanged) |
| `email` | optional string. Absent or `""` omits contact email. When present: trimmed, lower-cased, at most 254 characters, must match `^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$` |

`parseProfile` rejects unknown required shapes with
`blog: profile.json: <reason>` (existing error prefix; do
not invent a second profile error channel). Optional `role`
and `email` keys may be omitted from the JSON file. When
present as non-strings, parse fails. Empty `bio` may also be
omitted from the JSON file (Keystatic local/GitHub saves
often drop empty strings); `parseProfile` treats a missing
`bio` key as `""`.

`personNode` continues to emit:

```ts
{
  "@type": "Person",
  "@id": "https://abindran.com/#person",
  name: profile.name,
  url: "https://abindran.com/",
  sameAs: [...profile.sameAs],
}
```

`email` and `role` are never copied into `sameAs`. Per
Decision 4, `email` is never a JSON-LD `email` property.
`role` is display-only on the main hero.

Committed default file:

```json
{
  "name": "abindran",
  "bio": "",
  "sameAs": []
}
```

`role` and `email` stay absent until the owner sets them in
Keystatic. Fixture profile used by main-site tests may set
them explicitly under `tests/fixtures/`.

## Featured projects schema

Astro content collection in `apps/main`, Keystatic
collection `projects`, files
`apps/main/src/content/projects/<slug>.yaml`.

| Field | Contract |
| --- | --- |
| `title` | string, 1–120 characters |
| `description` | string, 1–280 characters |
| `tags` | array of 0–8 slugs matching `^[a-z0-9]+(?:-[a-z0-9]+)*$`, each ≤ 80 characters |
| `links` | array of 1–4 link objects |
| `order` | integer ≥ 1, unique among project files, gaps allowed |
| `draft` | boolean, default `false`. Drafts are omitted from the homepage |

Each link object:

| Field | Contract |
| --- | --- |
| `label` | string, 1–40 characters |
| `href` | absolute `https://` URL |

Content config uses `z` from `astro:schema` (same style as
`002-blog-v1`):

```ts
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80);
const projectLink = z.object({
  label: z.string().min(1).max(40),
  href: z.string().url().refine((value) => value.startsWith("https://")),
});
const project = {
  title: z.string().min(1).max(120),
  description: z.string().min(1).max(280),
  tags: z.array(slug).max(8),
  links: z.array(projectLink).min(1).max(4),
  order: z.number().int().positive(),
  draft: z.boolean().default(false),
};
```

Build failures:

- `main: <file>: duplicate order`
- `main: <file>: invalid link`
- `main: <file>: empty links`

Published projects render in `order` ascending. Ties break
by slug ascending. An empty published list shows the empty
state from `REQ-MAIN-003`.

Keystatic path (repo root, local and GitHub):
`apps/main/src/content/projects/*`, format YAML, no body
field.

## Latest posts

At `apps/main` build time, import `loadEntries` and
`feedCards` from `apps/blog/src/lib/entries.ts` (same
cross-app import style already used for `seo.ts`). Honor
`BLOG_CONTENT_ROOT`. Take
`feedCards(loadEntries()).slice(0, 3)`.

Each card on `abindran.com` shows:

- type badge: `Post`, `Note`, or `Series` (same kinds as
  `002-blog-v1` feed cards; chapters are never rows)
- `title`
- `date` (the feed card date) inside
  `<time datetime="YYYY-MM-DD">` with identical visible text
- `description` as the short summary when non-empty
- anchor `href` =
  `https://blog.abindran.com` + `card.path`

Series cards omit the chapter-count line on the main site
(badge, title, date, description, and link only). Drafts
and series with zero published chapters are already
excluded by `feedCards`.

Empty list copy: `No published Abindran Blog entries yet.`
plus a link labeled `Abindran Blog` to
`https://blog.abindran.com/`.

## Homepage composition

One pre-rendered column inside the existing `content`
measure. Stack order:

1. Site header: `h1` text `abindran.com`, theme toggle
   button (`REQ-MAIN-012`), nav with Blog link.
2. Bio and intro (`REQ-MAIN-002`): profile `name` as the
   section heading (`h2`), optional `role` line, then
   `bio` paragraph when non-empty. Empty `bio` omits the
   paragraph without a blank gap. Empty `role` omits the
   role line without a blank gap.
3. Featured projects (`REQ-MAIN-003`): heading
   `Featured projects`, then the curated list or empty
   state `No featured projects yet.`
4. Latest posts (`REQ-MAIN-004`): heading `Latest from
   Abindran Blog`, then up to three cards or the empty
   state above.
5. Activity (`REQ-HEAT-001`): heading `Activity`, then the
   view switcher and heatmap grid from
   [007 Activity heatmap](../007-activity-heatmap/spec.md).
6. Social and contact (`REQ-MAIN-005`): heading `Connect`,
   then links from `sameAs` (accessible labels derived from
   hostname when no richer label map exists) and optional
   `mailto:<email>` labeled `Email` when `email` is set.
   Empty `sameAs` and empty `email` omit the list and show
   `No social or contact links yet.` Hit targets use
   `min-height` / `min-width` `var(--spacing-touch)`.

Wireframe:

```
+------------------------------+
| abindran.com  [theme] [Blog] |
+------------------------------+
| Name                         |
| Role or focus (optional)     |
| Intro bio (when set)         |
+------------------------------+
| Featured projects            |
| Project title                |
| description                  |
| tags · links                 |
+------------------------------+
| Latest from Abindran Blog    |
| [Post] Title                 |
| date                         |
| summary                      |
+------------------------------+
| Activity                     |
| All · LeetCode · Blog · HTB  |
| heatmap grid                 |
+------------------------------+
| Connect                      |
| GitHub · X · Email           |
+------------------------------+
```

No cards-as-chrome: project and post rows are list items in
normal flow. Borders, if any, use token border colors only.

## Keystatic migration

Config file stays `apps/blog/keystatic.config.ts`. Admin UI
stays at `https://blog.abindran.com/keystatic/`.

### Storage

```ts
const storage = import.meta.env.DEV
  ? { kind: "local" as const }
  : {
      kind: "github" as const,
      repo: "abindran/abindran.com" as const,
      // pathPrefix omitted: GitHub paths are repo-root
    };
```

### Path map

Local and GitHub modes both use repository-root paths.
Local mode sets Keystatic `localBaseDirectory` to the
repository root (via
`apps/blog/src/pages/api/keystatic/[...params].ts`) so
paths do not need a `DEV`/`..` dual map. Keystatic rejects
`..` path segments and skips symlink dirents when building
its local tree.

| Resource | Path (repo root) |
| --- | --- |
| Posts | `apps/blog/src/content/posts/*` |
| Notes | `apps/blog/src/content/notes/*` |
| Series | `apps/blog/src/content/series/*` |
| Chapters | `apps/blog/src/content/chapters/**` |
| Post/note/chapter images | `apps/blog/src/assets/uploads` |
| Projects | `apps/main/src/content/projects/*` |
| Profile singleton | `packages/profile/profile` |

Image `publicPath` stays `/uploads/` (blog public assets).
Allowed image types, 2 MiB max, and required alt text stay
as in `002-blog-v1`.

### New CMS entries

- Singleton `profile` (label `Profile`): fields `name`,
  `bio`, `role` (label `Role or focus`), `sameAs` (array of
  URL fields, max 8), `email` (optional text). Format JSON
  matching the profile schema.
- Collection `projects` (label `Projects`): fields matching
  the featured projects schema. YAML files. No MDX body.

Navigation becomes
`["profile", "projects", "posts", "notes", "series", "chapters"]`.
Brand name stays whatever shipped Keystatic `ui.brand.name`
is at implementation (`Blog CMS` or `Abindran Blog` after
`004-blog-brand`); this feature does not rename it unless
`004` has already landed on `main`.

### Non-regression (`002-blog-v1`)

The migration MUST preserve:

- Fingerprinted companion CSS/JS with `sha384` SRI
  (`REQ-CMS-001`)
- Keystatic HTML `Cache-Control: no-store`
- Trailing-slash worker/middleware rewrites for
  `/keystatic/` and `/api/keystatic/`
- `X-Robots-Tag: noindex` on Keystatic and `/api/`
- Draft persistence IndexedDB + localStorage for posts,
  notes, and chapters (`REQ-CMS-002`)
- One-tap Publish without a second confirmation
  (`REQ-CMS-003`)
- View-manifest and CMS asset sync scripts

### Draft persistence for main-site fields

`apps/blog/public/cms.js` currently mounts companion tools
only on post, note, and chapter create or item routes.
This feature SHALL also mount `[data-cms-tools]` on:

- Profile singleton routes under `/keystatic/` whose path
  identifies the `profile` singleton
- Projects collection create and item routes under
  `/keystatic/` whose collection segment is `projects`

Collection ids: `projects` for the projects collection;
`profile` for the profile singleton with stable slug
`profile`. Series routes stay without companion tools.

Extend `apps/blog/src/cms/drafts.ts` and the companion panel
so those routes persist unsaved fields the same way posts,
notes, and chapters do: 300ms debounce on `input`/`change`,
IndexedDB then localStorage, restore when
`isBrowserDraftNewer` is true, `Discard draft`, clear on
Publish. Database `abindran-cms`, store `drafts`, key `id`.
`localStorage` key `abindran-cms-draft:<id>` and index
`abindran-cms-draft-index` stay.

Record shape (JSON):

```ts
type MainDraftRecord = {
  id: string; // `${collection}:${slug}`
  collection: "profile" | "projects";
  slug: string; // "profile" or project slug
  title: string; // profile name, or project title
  description: string; // profile bio, or project description
  body: string; // unused for these routes; always ""
  tags: string; // comma-joined project tags, or ""
  role: string; // profile role, or ""
  email: string; // profile email, or ""
  sameAs: string; // JSON array of https URL strings
  links: string; // JSON array of { label, href }
  order: number | null; // project order, or null on profile
  updatedAt: string; // ISO stamp of last local save
};
```

Accessible-name capture for profile: `Name`, `Bio`,
`Role or focus`, `Email`, and each `sameAs` URL control.
For projects: `Title`, `Slug`/`Slug*`, `Description`,
`Tag`, link `Label`/`Href` (or the pinned Keystatic labels),
and `Order`. Restore writes those controls through the same
React-aware setters as `002-blog-v1`. IF the pinned
Keystatic release cannot expose those controls to the
companion panel, THEN implementation stops and asks the
owner. It does not drop draft persistence for
`REQ-MAIN-006`.

## SEO / JSON-LD / sitemap / robots / OG

### JSON-LD

Homepage emits one `application/ld+json` script via the
existing `JsonLd` component. Nodes:

- `Person` from `personNode(profile)` (no `email` in
  `sameAs`)
- `WebSite` with `name` `abindran.com` and `url`
  `https://abindran.com` (no trailing slash; Gate 6)

Both homepages continue to emit the same `Person` object
from `@abindran/profile`.

### Sitemap and robots

`apps/main` `/sitemap.xml` keeps the 001 static glob of
public pages (homepage). `/robots.txt` stays:

```
User-agent: *
Allow: /
Sitemap: https://abindran.com/sitemap.xml
```

### OG image

`scripts/og/generate.ts` continues to write
`apps/main/public/og/home.png` (1200×630, ≤ 200 KiB) using
owner tokens. Homepage meta `og:image` /
`twitter:image` point at
`https://abindran.com/og/home.png`.

### CI SEO

`pnpm seo:check` continues to crawl `apps/main` public
routes. This feature adds no new SEO failure codes. Missing
description, bad canonical, missing OG, invalid JSON-LD, or
budget failures still exit non-zero. Lab LCP and CLS apply
to the main homepage. INP theme-toggle sampling on main
applies once `REQ-MAIN-012` ships the toggle (the Gate 6
plan for 002 already excluded main from INP when no toggle
existed; this feature restores the theme click sample on
main).

## Design tokens and theme

### Token discipline (`REQ-MAIN-011`)

- Do not edit `SDD/design/DESIGN.md` or
  `SDD/design/tokens/tokens.json` in this feature.
- Do not add a hex, `rgb(`, `hsl(`, named color, font
  family, spacing scale, radius, breakpoint, shadow, or
  z-index literal in `apps/main` sources.
- Author CSS only in `apps/main/src/styles/*.css` plus the
  token import. No `<style>` block and no inline `style`
  attribute.
- Use generated custom properties for color, type, spacing,
  radius, and z-index. Never `var(--token, fallback)`.
- Do not install Tailwind.
- Fonts stay Inter and JetBrains Mono via `@fontsource/*`
  with `font-display: swap` and latin `woff2` preloads as
  already shipped on main.

`pnpm design:lint`, `pnpm design:drift`, `pnpm tokens:check`,
`pnpm lint:styles`, and `pnpm lint:design-values` stay green.

### Dark / light toggle (`REQ-MAIN-012`)

Match Abindran Blog (`002-blog-v1` Theme / `REQ-READ-006`):

- Inline head script reads `localStorage` key `theme`.
  Only `light` and `dark` are honored; any other value
  leaves the document on the system scheme.
- Toggle is a `button`. Accessible name is `Use light mode`
  when the active scheme is dark, and `Use dark mode` when
  the active scheme is light.
- Active scheme is the stored value, or system
  `prefers-color-scheme` when nothing is stored.
- Activating writes the other value, sets
  `document.documentElement.dataset.theme`, and uses the
  same `activeTheme` / `themeLabel` / `toggledTheme`
  helpers from `apps/blog/src/lib/theme.ts` (import or
  relocate to a shared module without behavior change).
- `apps/main/src/styles/theme.css` gains the same
  `data-theme` light/dark surfaces as the blog theme sheet
  for header, links, and body. No hard-coded colors.
- Storage key is shared (`theme`), so a visitor who toggles
  on one site keeps the preference on the other when the
  browser shares `localStorage` origin boundaries (each
  origin has its own store; no cross-origin sync is
  required). Behavior per origin matches the blog.

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).
Each requirement keeps the PRD behavior and adds the
contracts above.

### REQ-MAIN-001

The system shall render the `abindran.com` homepage as one
pre-rendered editorial page with five core sections in this
order: bio and intro, featured projects, latest posts from
Abindran Blog, Activity, and social and contact links. The
page shall
keep a Blog navigation link to `https://blog.abindran.com`
with visible text `Blog`, and shall label that blog as
Abindran Blog in the latest-posts heading and empty state.

- Given a built `apps/main` homepage with profile, projects,
  and blog fixtures
- When a visitor opens `https://abindran.com/`
- Then the document order is bio/intro, featured projects,
  latest posts, activity, then connect; the nav contains
  `a[href="https://blog.abindran.com"]` with text `Blog`;
  and the latest-posts heading contains `Abindran Blog`

### REQ-MAIN-002

The system shall render a bio and intro section that
displays profile `name`, optional `role`, and `bio` using
design tokens only. IF `role` is absent or empty, THEN the
hero shall omit that line without a blank heading gap. IF
`bio` is empty, THEN the intro paragraph is omitted.

- Given `name` `abindran`, `role` `Systems engineer`, and a
  non-empty `bio`
- When a visitor loads `/`
- Then the bio section shows `abindran`, `Systems engineer`,
  and the bio text as the first content section after the
  header

- Given the same name and bio and no `role`
- When a visitor loads `/`
- Then the role line is absent and the name sits directly
  above the bio with no empty placeholder node

### REQ-MAIN-003

The system shall render featured projects from
`apps/main/src/content/projects/` in `order` ascending. Each
published project shows title, description, tags, and links.
IF the published list is empty, THEN the section shows
`No featured projects yet.`

- Given two published projects ordered 1 then 2
- When a visitor opens the featured projects section
- Then both appear in that order with titles, descriptions,
  tags, and working `https://` links

- Given zero published projects
- When a visitor opens that section
- Then the empty copy `No featured projects yet.` is shown
  and the other sections remain usable

### REQ-MAIN-004

The system shall surface at most the three newest
`feedCards` from monorepo Abindran Blog content on
`abindran.com`, each with badge, title, date, summary when
present, and a canonical `https://blog.abindran.com.../`
link. IF no published feed cards exist, THEN the empty state
names Abindran Blog and links to
`https://blog.abindran.com/`.

- Given the `002-blog-v1` fixture content (series, post,
  note)
- When a visitor opens the latest posts section
- Then the three cards are Fixture series, Fixture post,
  and Fixture note in that feed order, each linking to the
  matching `blog.abindran.com` path

- Given an empty blog content root
- When a visitor opens that section
- Then the page shows `No published Abindran Blog entries
  yet.` and a link to `https://blog.abindran.com/`, with no
  page error

### REQ-MAIN-005

The system shall render `sameAs` links and optional profile
`email` as `mailto:` with accessible labels and
`touch`-sized targets. IF both are empty, THEN the list is
replaced by `No social or contact links yet.` without broken
anchors. `email` is omitted from JSON-LD `sameAs`.

- Given `sameAs` `https://github.com/abindran` and `email`
  `hello@abindran.com`
- When a visitor opens the Connect section and a validator
  reads JSON-LD
- Then the section has a GitHub link and a mailto link
  labeled `Email`, each with min touch size, and Person
  `sameAs` is only the https list

- Given empty `sameAs` and no `email`
- When a visitor opens that section
- Then there is no empty `a[href=""]`, and the empty copy is
  shown

### REQ-MAIN-006

The system shall let the owner create, edit, and publish
profile fields (including `role` and `email`), featured
projects, and existing blog collections through
`https://blog.abindran.com/keystatic/` on desktop Chromium
and iPhone WebKit, preserving SRI, fingerprinting,
trailing-slash security, draft restore, and one-tap publish.

- Given `/keystatic/` on desktop Chromium and on iPhone 15
  WebKit
- When the owner edits profile `role`, a project, and a
  `sameAs` URL, waits for the 300ms draft save, reloads,
  then activates Publish once
- Then the draft restores after reload, controls work by
  touch without horizontal overflow, Publish succeeds
  without a second confirmation dialog, and Keystatic HTML
  still ships fingerprinted companion assets with `sha384`
  SRI

### REQ-MAIN-007

WHEN the owner publishes editable `abindran.com` content
from Keystatic, the system shall commit to the GitHub
repository under repo-root paths, and both apps shall keep
reading Person identity from `@abindran/profile` only. The
system shall NEVER introduce a second profile document.

- Given GitHub storage without `pathPrefix` and a Profile
  publish that changes `bio`
- When the commit lands and `pnpm build` runs
- Then `packages/profile/profile.json` holds the new bio,
  both apps' Person nodes reflect it, and no
  `apps/main`-local profile file exists

- Given a Projects publish
- When the commit is inspected
- Then the project YAML path is under
  `apps/main/src/content/projects/`

### REQ-MAIN-008

The system shall pre-render the homepage with a
trailing-slash canonical `https://abindran.com/`, unique
non-empty title and description, complete OpenGraph and
Twitter tags, and a resolvable build-time OG image.

- Given a built `apps/main` output
- When an SEO checker inspects `/`
- Then canonical is `https://abindran.com/`, title is
  `abindran.com`, description is non-empty, OG/Twitter tags
  are present, and `https://abindran.com/og/home.png`
  returns a 1200×630 PNG

### REQ-MAIN-009

The system shall emit JSON-LD `Person` and `WebSite` on the
homepage from the shared profile, generate `/sitemap.xml`
and `/robots.txt` for `apps/main`, and keep RSS
autodiscovery pointing at
`https://blog.abindran.com/rss.xml`.

- Given a built homepage with the committed profile
- When a validator reads the HTML, sitemap, and robots file
- Then `Person` and `WebSite` parse, sitemap lists
  `https://abindran.com/`, robots references that sitemap,
  and the RSS autodiscovery href is
  `https://blog.abindran.com/rss.xml`

### REQ-MAIN-010

WHEN `pnpm seo:check` runs, the system shall validate public
`apps/main` routes against the project SEO rules. IF any
`apps/main` route violates a rule, THEN the check exits
non-zero.

- Given a main homepage whose meta description is removed
- When `pnpm seo:check` runs
- Then the check exits non-zero and reports that route

### REQ-MAIN-011

The system shall style `apps/main` exclusively with
generated CSS custom properties from owner tokens,
including Inter and JetBrains Mono, light and dark parity,
the `content` measure, and `touch` targets, introducing zero
invented visual token values and without installing
Tailwind.

- Given owner-supplied tokens and the `003-main-site` style
  sources
- When `pnpm lint:styles`, `pnpm lint:design-values`,
  `pnpm design:lint`, `pnpm design:drift`, and
  `pnpm tokens:check` run
- Then each exits 0 and `SDD/design/` is unchanged by this
  feature

### REQ-MAIN-012

The system shall provide a dark and light mode toggle on
`abindran.com` that defaults to system `prefers-color-scheme`,
persists an explicit choice in `localStorage` key `theme`,
and applies theme only through `data-theme`, `color-scheme`,
and generated tokens, matching Abindran Blog.

- Given a dark system scheme and no stored `theme`
- When the visitor loads `abindran.com`, activates
  `Use light mode`, and reloads
- Then the first load has no `data-theme`, the click sets
  `data-theme` to `light` and stores `light`, and the reload
  keeps `light`

## Traceability matrix

Tests ship with the implementation that makes the
requirement active. Follow
[traceability](../../_shared/traceability.md). Traceability
reads every `### REQ-...` heading in this file once
`Current phase` is `Implement` or later. Until then, the
matrix is the plan for Gate 9.

| REQ | Vitest | Playwright |
| --- | --- | --- |
| `REQ-MAIN-001` | `tests/main/home.test.ts` | `automation/main/home.spec.ts` |
| `REQ-MAIN-002` | `tests/main/hero.test.ts` | `automation/main/home.spec.ts` |
| `REQ-MAIN-003` | `tests/main/projects.test.ts` | `automation/main/home.spec.ts` |
| `REQ-MAIN-004` | `tests/main/latest-posts.test.ts` | `automation/main/home.spec.ts` |
| `REQ-MAIN-005` | `tests/main/connect.test.ts`, `tests/profile/email.test.ts` | `automation/main/home.spec.ts` |
| `REQ-MAIN-006` | `tests/blog/cms-config.test.ts` | `automation/blog/cms.spec.ts`, `automation/main/cms-main.spec.ts` |
| `REQ-MAIN-007` | `tests/blog/cms-config.test.ts`, `tests/profile/parse.test.ts` | none |
| `REQ-MAIN-008` | `tests/seo/main-rules.test.ts` | `automation/seo/seo.spec.ts` |
| `REQ-MAIN-009` | `tests/seo/main-rules.test.ts`, `tests/blog/identity.test.ts` | `automation/blog/identity.spec.ts` |
| `REQ-MAIN-010` | `tests/seo/main-rules.test.ts` | `automation/seo/seo.spec.ts` |
| `REQ-MAIN-011` | `tests/styles/design-values.test.ts` | none |
| `REQ-MAIN-012` | `tests/main/theme.test.ts` | `automation/main/theme.spec.ts` |

## Owner-only

The agent lists these and does not work around them.

- Approving this spec at Gate 4. Squash-merge stays with the
  owner.
- Supplying bio, role, email, `sameAs`, and featured project
  content for the first publish.
- Completing parallel `004-blog-brand` so both sites share
  the Abindran Blog display name on RSS autodiscovery.
- Starting the release workflow after CMS publishes so live
  `abindran.com` updates.
- Squash-only merge, with the pull request title as the
  squash commit message.

## Out of scope

- Hosting `/keystatic/` on `abindran.com`.
- Re-implementing search, comments, sandboxes, newsletter,
  or D1 analytics on `apps/main`.
- Project case-study pages beyond the homepage list.
- Reader accounts or multi-author roles.
- Editing `SDD/design/` or inventing tokens.
- Installing Tailwind.
- Changing release-tag deploy rules.
- Automatic Cloudflare Pages rebuild on CMS commit.
- Cross-origin theme sync between `abindran.com` and
  `blog.abindran.com`.

## Open questions

Closed at Gate 2 on 2026-12-20. The owner accepted all six
recommended defaults with "Approved". No new Gate 3 open
questions. Alternatives stay in the PRD open-questions
section as the record.

`status` values and transitions: [workflow](../../_shared/workflow.md).
