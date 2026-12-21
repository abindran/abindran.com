---
status: Delivered
---

# Spec: Blog v1

This file is shipped behavior in `SDD/specs/`. The owner
approved it at Gate 4 on 2026-12-18 with "Defaults,
Approved 002". Gate 12 Deliver moved it here from
`SDD/prd/002-blog-v1/` after Waves A and B and the
Keystatic Cloudflare Pages and companion-panel fixes.
Follow [workflow](../../_shared/workflow.md).

## Source PRD

[PRD 002 Blog v1](../../prd/002-blog-v1/prd.md),
`status: Delivered`. The owner's Gate 2 words were
"Defaults, Approved 002 PRD". See [status](status.md).

Tools come from [tech stack](../../project/tech-stack.md).
Principles come from
[constitution](../../project/constitution.md). Design values
come from [design source](../../design/README.md). Domain
terms come from [glossary](../../project/glossary.md). The
harness contracts come from
[001 spec](../001-harness-and-ci/spec.md). This spec does
not restate those files. Where this spec names a 001
delta, the delta is explicit.

## Decisions

The Gate 2 approval accepted these five defaults. This spec
is written to them.

1. **Phase A, then Phase B**, under this PRD. Phase A is the
   unified feed, series, reading features except sandboxes,
   SEO, D1 analytics, the Resend newsletter, and the
   desktop and iPhone Keystatic CMS. Phase B is lazy-loaded
   Sandpack and Godbolt sandboxes, plus cross-posting and
   companion distribution.
2. **Double opt-in.** A confirmation link must be opened
   before an address is subscribed.
3. **Direct API publish** for Dev.to, Hashnode, Bluesky, X,
   and Telegram when that platform's secrets are configured.
   **Copy-ready fallback** for Medium, LinkedIn, Reddit, and
   WhatsApp, and for any API platform whose secret is missing
   or whose call fails.
4. **Structurally token-clean.** This feature invents no
   visual token. `SDD/design/tokens/tokens.json` and
   `SDD/design/DESIGN.md` stay untouched. The visual-theme
   pass is a later change after the owner supplies tokens.
5. **Mocks in dev and CI.** Cloudflare D1, Resend, Giscus,
   and the cross-posting APIs degrade to the fallbacks in
   this spec when their secrets or bindings are absent.
   Live secrets are an owner step before production deploy.

The owner approved this spec at Gate 4 on 2026-12-18 with
"Defaults, Approved 002". That approval accepts the four
recommended defaults in [Open questions](#open-questions):

1. **Publish target.** One-tap publish commits the entry
   to `main` and does not deploy. The live site updates on
   the next release.
2. **Keystatic admin route.** `/keystatic/` runs on demand.
   Reader pages stay static.
3. **Series in the feed.** One Series card, with the
   chapter count and the latest update. Chapters are not
   feed rows.
4. **Tailwind.** This pass does not install Tailwind.
   Structural CSS only, until the owner supplies visual
   tokens.

Gate 2 review nits that this spec closes:

- Mermaid, Giscus, and live view counts have failure
  scenarios on `REQ-READ-003`, `REQ-READ-007`, and
  `REQ-ANA-002`.
- `REQ-SEO-003` states the Core Web Vitals and asset
  budgets as numbers.
- A Series is one feed card. See [Feed](#feed) and
  [OQ-3](#oq-3).
- Reader routes stay static. Request-time routes are the
  Pages Functions in [Routing](#routing).

## Phases

| Phase | Requirements |
| --- | --- |
| A | `REQ-BLOG-001`–`004`, `REQ-READ-001`–`007`, `REQ-SEO-001`–`003`, `REQ-ANA-001`–`002`, `REQ-NWS-001`, `REQ-CMS-001`–`003`, `REQ-DES-001` |
| B | `REQ-READ-008`, `REQ-XPOST-001`–`003` |

Phase A does not render a sandbox and does not call a
distribution API. Phase B adds those behaviors on top of
the Phase A pages and CMS. Neither phase edits
`SDD/design/`.

Traceability reads every `### REQ-...` heading in this file
once `Current phase` is `Implement` or later, and it rejects
a test whose id is not active. See
[001 spec](../001-harness-and-ci/spec.md) and
`scripts/traceability/check.ts`. The checker is not
changed. Phase A stays mergeable because the Phase A
implementation change moves only these blocks, unchanged,
into `SDD/prd/002-blog-v1/phase-b.md`:

- `### REQ-READ-008` through the line before
  `### REQ-SEO-001`
- `### REQ-XPOST-001` through the line before
  `### REQ-DES-001`
- the traceability rows for those four ids

Nothing else moves. The Distribution section, the sandbox
bullets, and the Phase B wireframe stay here. They are not
headings, so they do not make a requirement active. The
Phase B change moves the three blocks back to those places
before it sets `Current phase` to `Implement`. This draft
does not move them. Gate 4 reviews both phases here.

Phase A ships with no `Sandbox` module, no preview drawer,
and no `POST /api/distribute/` route. Phase B adds those
three and does not change Phase A URLs, the D1 tables, or
the newsletter contract.

## Conventions

- Inherit the 001 conventions: exact dependency versions,
  `workspace:*` only for workspace packages, no inline
  comments, TSDoc on exports only, commands from the
  repository root, and a failing check that exits non-zero.
- A blog content or build failure that this spec names
  writes one stderr line `blog: <location>: <reason>` and
  exits non-zero, except the Mermaid warning in
  `REQ-READ-003`, which does not fail the build.
- New SEO failures use the 001 SEO failure line and a code
  from [SEO budgets](#seo-budgets). They are sorted by code
  with the existing codes.
- Playwright projects stay `desktop-chromium`,
  `iphone-webkit` (`devices['iPhone 15']`), and `seo`.
  Blog and CMS tests live under `automation/blog/` so both
  browser projects run them.
- `apps/main` keeps its 001 homepage title
  `abindran.com`, description `abindran.com home page.`,
  h1 `abindran.com`, and Blog link
  `a[href="https://blog.abindran.com"]` with text `Blog`.
  `REQ-HAR-001` asserts that href. This feature does not
  change it.
- The blog homepage title and h1 are
  `Abindran Blog`. The 001 blog home test asserts both.

## Routing

Astro 5 `output: 'static'` stays in both apps.
`trailingSlash: 'always'` and `build.format: 'directory'`
stay. `apps/blog` keeps `adapter: cloudflare()` from
`@astrojs/cloudflare` on the Astro 5 line already pinned
(12.x in the 001 lockfile; the implementation re-checks the
peer range). Do not set `output: 'server'` and do not set
`output: 'hybrid'` (Astro 5 removed `hybrid`).

A page or endpoint is static unless it exports
`prerender = false`. The static server from `REQ-HAR-006`
still serves the pre-rendered files. On-demand routes are
not in that static output. Vitest calls their functions
with a mock request. Playwright covers them only where this
spec names a dev server.

### Static routes

| URL | Source | Phase |
| --- | --- | --- |
| `/` | `apps/blog/src/pages/index.astro` | A |
| `/posts/<slug>/` | `src/pages/posts/[slug].astro` | A |
| `/notes/<slug>/` | `src/pages/notes/[slug].astro` | A |
| `/series/` | `src/pages/series/index.astro` | A |
| `/series/<series>/` | `src/pages/series/[series].astro` | A |
| `/series/<series>/<chapter>/` | `src/pages/series/[series]/[chapter].astro` | A |
| `/tags/` | `src/pages/tags/index.astro` | A |
| `/tags/<tag>/` | `src/pages/tags/[tag].astro` | A |
| `/search/` | `src/pages/search.astro` | A |
| `/newsletter/check-email/` | static page | A |
| `/newsletter/confirmed/` | static page | A |
| `/newsletter/confirm-failed/` | static page | A |
| `/newsletter/rejected/` | static page | A |
| `/newsletter/try-later/` | static page | A |
| `/rss.xml` | `src/pages/rss.xml.ts`, static `GET` | A |
| `/sitemap.xml` | existing endpoint, extended | A |
| `/robots.txt` | existing endpoint, extended | A |
| `/og/<name>.png` | build-time file in `public/og/` | A |
| `apps/main` `/` | existing page, plus the identity tags in `REQ-BLOG-004` | A |

`getStaticPaths` returns published entries only. A draft or
an unknown slug has no page. The static server returns 404.

### On-demand routes

These export `prerender = false`. They are Cloudflare Pages
Functions. They are absent from the sitemap. No public
reader page links to them.

| Method and URL | Role | Phase |
| --- | --- | --- |
| `POST /api/views/` | Count a Post or Note view | A |
| `GET /api/views/<collection>/<slug>/` | Read a view count | A |
| `POST /api/newsletter/subscribe/` | Start double opt-in | A |
| `GET /api/newsletter/confirm/` | Consume a confirmation token | A |
| `/keystatic/[...params]` | Keystatic admin UI | A |
| `/api/keystatic/[...params]` | Keystatic API | A |
| `POST /api/distribute/<platform>/` | Cross-post or companion publish | B |

`<platform>` is one of `devto`, `hashnode`, `medium`, `x`,
`linkedin`, `bluesky`, `reddit`, `telegram`, `whatsapp`.
Any other platform is 404.

`@keystatic/astro` injects the two Keystatic routes with
`prerender: false`. `/keystatic/` is the one non-API route
that is on demand. See [OQ-2](#oq-2). Reader HTML stays
static.

`apps/main` has no on-demand route.

`apps/blog/src/middleware.ts` sets `X-Robots-Tag: noindex`
on `/keystatic`, `/keystatic/`, any path under them, and
any path under `/api/`.

## URL rule

The 001 URL rule still applies. Canonical, sitemap `<loc>`,
RSS `link` and `guid`, and `canonical_url` use it.

- A page URL is `https://blog.abindran.com` plus a path that
  ends in `/`, with no query and no fragment.
- `/posts/<slug>/`, `/notes/<slug>/`,
  `/series/<series>/`, `/series/<series>/<chapter>/`, and
  `/tags/<tag>/` follow that rule.
- `<slug>`, `<series>`, `<chapter>`, and `<tag>` match
  `^[a-z0-9]+(?:-[a-z0-9]+)*$` and are at most 80
  characters.
- API routes also end in `/` because `trailingSlash` is
  `always`. Their query strings are not page canonicals.
- The confirmation URL is
  `https://blog.abindran.com/api/newsletter/confirm/?token=<token>`.
- The view script and the newsletter form post to the
  trailing-slash path. They do not rely on a redirect.

## Page metadata

Document `<title>` and `<meta name="description">` for
every public HTML page. `og:title` equals the title.
`og:description` equals the description. A fixed
description that collides with another page on that site
fails the build with `blog: <path>: duplicate description`.
The same rule applies to titles, `blog: <path>: duplicate
title`. The check is site-wide and includes these fixed
strings.

| Path | Title | Description |
| --- | --- | --- |
| `/` | `Abindran Blog` | the profile bio when it is non-empty and unique, otherwise `Abindran Blog home page.` |
| `/posts/<slug>/` | entry `title` | entry `description` |
| `/notes/<slug>/` | entry `title` | entry `description` |
| `/series/` | `Series` | `Published series.` |
| `/series/<series>/` | series `title` | series `description` |
| `/series/<series>/<chapter>/` | chapter `title` | chapter `description` |
| `/tags/` | `Tags` | `Tags on published entries.` |
| `/tags/<tag>/` | `Tag: <tag>` | `Entries tagged <tag>.` |
| `/search/` | `Search` | `Search published entries.` |
| `/newsletter/check-email/` | `Check your email` | `Check your email to confirm.` |
| `/newsletter/confirmed/` | `Subscription confirmed` | `Your subscription is confirmed.` |
| `/newsletter/confirm-failed/` | `Confirmation failed` | `This confirmation link is not valid.` |
| `/newsletter/rejected/` | `Subscription not accepted` | `Enter a valid email address.` |
| `/newsletter/try-later/` | `Try again later` | `The signup could not be sent. Try again later.` |

`apps/main` `/` keeps the 001 title `abindran.com` and
description `abindran.com home page.`

Every public blog page stacks in one column, in this
order: the `h1`, the theme `button`, a link named `Search`
to `/search/`, then the page body. The homepage `h1` is
`Abindran Blog`. An entry `h1` is the entry title. The
homepage inserts the bio paragraph, when the bio is
non-empty, after the Search link and before the feed. The
search form is only on `/search/`. It is `method="get"`
`action="/search/"` with one input named `q`.

`BreadcrumbList` items, in order, each with `name` and
`item` URL:

| Page | Items |
| --- | --- |
| Post or Note | `Home` `/`, then the entry title and its canonical URL |
| Series landing | `Home` `/`, `Series` `/series/`, then the series title and its canonical URL |
| Chapter | `Home` `/`, `Series` `/series/`, the series title and series URL, then the chapter title and its canonical URL |
| Tag page | `Home` `/`, `Tags` `/tags/`, then `Tag: <tag>` and the tag URL |

## Content

Astro 5 content layer, `apps/blog/src/content.config.ts`,
`glob` loaders, and `z` from `astro:schema`. Body files are
MDX. Series metadata is YAML. Drafts are excluded from the
feed, indexes, sitemap, RSS, Pagefind, view manifest, and
`getStaticPaths`.

| Collection | File | Canonical path |
| --- | --- | --- |
| `posts` | `src/content/posts/<slug>.mdx` | `/posts/<slug>/` |
| `notes` | `src/content/notes/<slug>.mdx` | `/notes/<slug>/` |
| `series` | `src/content/series/<slug>.yaml` | `/series/<slug>/` |
| `chapters` | `src/content/chapters/<series>/<slug>.mdx` | `/series/<series>/<slug>/` |

Shared entry fields:

| Field | Contract |
| --- | --- |
| `title` | string, 1–120 characters |
| `description` | string, 1–160 characters |
| `publishedAt` | `YYYY-MM-DD` |
| `updatedAt` | optional `YYYY-MM-DD`, absent or ≥ `publishedAt` |
| `tags` | array of 0–8 slugs |
| `draft` | boolean, default `false` |

A chapter also has `series` (slug of an existing series)
and `order` (integer ≥ 1, unique among that series'
chapters, gaps allowed). Posts, notes, and series use
`entry` or `seriesEntry`. Chapters use `chapter`. The
content config expresses that with `z` from `astro:schema`:

```ts
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const entry = {
  title: z.string().min(1).max(120),
  description: z.string().min(1).max(160),
  publishedAt: day,
  updatedAt: day.optional(),
  tags: z.array(slug).max(8),
  draft: z.boolean().default(false),
};
const seriesEntry = entry;
const chapter = {
  ...entry,
  series: slug,
  order: z.number().int().positive(),
};
```

`packages/profile` parses with the same style of schema:
`name` `z.string().min(1).max(80)`, `bio`
`z.string().max(280)`, `sameAs`
`z.array(z.string().url()).max(8)`, and each URL must start
with `https://`. A profile that fails that schema fails the
build with `blog: profile.json: <reason>`.

A `day` must be that calendar date in UTC. `2026-13-40`
fails with `blog: <file>: invalid date`. Content build
fails with `blog: <file>: duplicate title`,
`duplicate description`, `unknown series`,
`duplicate order`, or `updatedAt before publishedAt` when
those rules break. Title and description uniqueness uses
the [page metadata](#page-metadata) rule.

Dates render as the `YYYY-MM-DD` string inside
`<time datetime="YYYY-MM-DD">`. The visible text equals the
attribute. This is the structural date until `DESIGN.md`
defines a display format. Reading time is
`max(1, round(wordCount / 200))` where words are
`trim().split(/\s+/)` on the plain text of the body, and an
empty body has 0 words. The text is `1 min read` or
`<n> min read`. `apps/blog/src/lib/reading.ts` exports
`readingMinutes`.

### Profile

`packages/profile/profile.json` is the only profile. Both
apps depend on `@abindran/profile` with `workspace:*`.
The package exports the parsed value.

| Field | Contract |
| --- | --- |
| `name` | string, 1–80 characters |
| `bio` | string, 0–280 characters |
| `sameAs` | 0–8 absolute `https://` URLs |

The committed file is `name` `abindran`, `bio` `""`,
`sameAs` `[]`. An empty bio omits the intro paragraph. A
non-empty bio renders in the homepage stack from
[Page metadata](#page-metadata). The homepage description
comes from that table. `packages/profile` reads
`process.env.BLOG_PROFILE` when that path is set, and
otherwise its own `profile.json`. The fixture build sets
`BLOG_PROFILE` to `tests/fixtures/blog-profile.json`.

### Feed

The homepage feed is one list, newest first. A Post, Note,
chapter, or series has its own key: `updatedAt` when
present, otherwise `publishedAt`. A Series card's sort key
is the maximum of the series' own key and the own key of
each published chapter. Ties break by canonical path
ascending.

A Series contributes one card. The card shows the Series
badge, title, sort date, description, and `<n> chapters`
for the published chapter count. A series with zero
published chapters is omitted. A chapter is not a feed row.
A standalone Post or Note is one card with its badge,
title, sort key as the date, and description.

An empty feed renders `No published entries.`

The fixture in [Fixtures](#fixtures) sorts as Fixture
series (`2026-12-18`, `3 chapters`), then Fixture post,
then Fixture note.

### Series pages

`/series/` lists each published series that has at least
one published chapter, in feed order, with the same card
fields, linking to the series landing page.

The landing page shows the Series badge, title,
description, published date, updated date when
`updatedAt` is present and different, the chapter count,
and the published chapters in `order` ascending. Each row
links to the chapter.

A chapter page shows the series title, `Part <order>`, the
chapter title, dates, reading time, tags, and the body.
Navigation is `Previous`, `Series`, and `Next`. Previous
and Next are omitted at the ends. `Series` links to the
landing page. Neighbors skip drafts.

### Tags and search

`/tags/` lists every tag used by a published Post, Note,
chapter, or series entry, in code-point order, with its
count. `/tags/<tag>/` lists matching Posts, Notes,
chapters, and series entries in feed order. A series entry
matches on its own tags. A chapter matches on the chapter
tags.

Pagefind indexes published posts, notes, series landings,
and chapters after `astro build`. Pagefind assets load
only on `/search/`. A query with no match renders
`No matching entries.` A match shows the title, badge,
excerpt, and canonical path. An empty `q` shows the field
and no result list. The form is the one in
[Page metadata](#page-metadata).

## Reading

MDX rendering:

- Expressive Code highlights fenced code. A fence info
  string may carry `title="..."` and a line range such as
  `{1,3}`. The copy control's text is `Copy`, and after a
  successful copy it is `Copied`. The raw fence text is
  what reaches the clipboard. The theme object this feature
  passes uses `currentColor` and `transparent` only, until
  color tokens exist. It does not contain a hex or `rgb(`
  literal. If the pinned release cannot render a frame
  without a hex theme, implementation stops and asks the
  owner. It does not commit a hex theme.
- KaTeX runs at build time with MathML output and
  `throwOnError: true`. Invalid math fails the build with
  `blog: <file>: invalid math`. No KaTeX stylesheet and no
  client KaTeX script are shipped.
- A `mermaid` fence is rendered at build time to an SVG
  inside `<figure class="diagram">`. The SVG has
  `role="img"` and a `<title>`. Parse or render failure
  does not fail the build. The figure instead contains the
  paragraph `Diagram failed to render.` and a `<pre>` of
  the source. Stderr gets
  `mermaid: <file>: diagram failed to parse`. No client
  Mermaid script is shipped. `apps/blog/src/styles/content.css` sets
  `max-width: 100%` on `img, svg, video, .diagram svg` and
  `overflow-x: auto` on `.diagram`, so a wide SVG scrolls
  inside the figure. The page itself does not scroll
  horizontally.
- Giscus is a client widget on published Post and Note
  pages only. Series landings and chapters do not mount it.
  It mounts only when all four are non-empty:
  `PUBLIC_GISCUS_REPO`, `PUBLIC_GISCUS_REPO_ID`,
  `PUBLIC_GISCUS_CATEGORY`, `PUBLIC_GISCUS_CATEGORY_ID`.
  Otherwise the comments section is absent: no heading, no
  script, no iframe. The theme sent to Giscus is `light` or
  `dark`, matching `data-theme` when set and otherwise the
  system `prefers-color-scheme`. Toggling posts
  `{ giscus: { setConfig: { theme } } }` to the iframe.
  When the four values are set and the script errors, the
  section shows the heading `Comments` and the text
  `Comments are unavailable.` The entry body stays. No
  uncaught page error.
- Phase B sandboxes are the MDX component `Sandbox` from
  `apps/blog/src/components/Sandbox.tsx`. Phase A does not
  add that module. The markup is:

  ```mdx
  <Sandbox kind="sandpack" template="react">
  {`export default function App() { return "sandbox"; }`}
  </Sandbox>
  ```

  ```mdx
  <Sandbox kind="godbolt" lang="rust">
  {`fn main() {}`}
  </Sandbox>
  ```

  `template` is `javascript`, `typescript`, `react`,
  `html`, or `css`. `lang` is `c`, `cpp`, `rust`, or
  `linux`. The children are the source string. Any other
  `kind`, `template`, or `lang` fails the build with
  `blog: <file>: unknown sandbox`. The static HTML is a
  `pre` of the source and a button `Load sandbox`. It has
  no iframe and no URL containing `sandpack` or `godbolt`.
  `@codesandbox/sandpack-react` is loaded with dynamic
  `import()` inside the click handler or the intersection
  handler, not in the initial module graph. Godbolt has no
  package. Its iframe `src` is an `https://godbolt.org/`
  URL that includes the source. The runtime loads on the
  first scroll that happens while the placeholder is in
  the viewport, or on activating the button, whichever
  comes first. It does not load during the initial load
  event. The Phase B fixture file is
  `tests/fixtures/blog-phase-b/posts/sandbox-post.mdx`.
  The Phase A fixture build does not include it.

### Theme

`apps/blog/src/styles/theme.css` sets `color-scheme`,
applies owner-supplied generated tokens for light and dark
surfaces (including system `prefers-color-scheme` when no
`data-theme` is stored), loads the editorial reading
measure (`--spacing-content`), sticky header chrome
(`--z-index-sticky`), touch-sized controls
(`--spacing-touch`), and `150ms` ease-out micro-transitions
that honor `prefers-reduced-motion: reduce`. Site nav links
are editorial text links with `aria-current="page"`
underline styling; the theme toggle is a distinct circular
icon button with inline SVG moon and sun icons
(`aria-hidden="true"`). Footer links use muted text without
default underline emphasis. The newsletter card shows a
`Newsletter` heading and a short editorial description
above the email form. `apps/blog/src/styles/content.css`
styles prose, code, math, diagrams, and the newsletter card
with the same tokens. `apps/main` shares the same light/dark
token surfaces and header/nav language without a theme
toggle.

An inline head script reads `localStorage` key `theme`.
The only stored values it honors are `light` and `dark`.
Any other value leaves the document on the system scheme.
The toggle is a button. Visible label is the icon only: moon
when the active scheme is light, sun when it is dark. Its
accessible name and `title` are `Use light mode` when the
active scheme is dark, and `Use dark mode` when the active
scheme is light. The active scheme is the stored value, or
the system preference when nothing is stored. Activating it
writes the other value and sets
`document.documentElement.dataset.theme`. The toggle adds
`theme-switching` on the root for that update so `150ms`
color and background transitions do not interpolate light
tokens onto the dark surface. No stylesheet sets `color`,
`background-color`, `font-family`, or `z-index` to a
literal. No width media query.

## Wireframes

One column. No breakpoint layout until breakpoint tokens
exist. The iPhone 15 project and the desktop project see
the same stacking. The publish control is in normal flow,
once at the top of the CMS form and once at the bottom.
Both submit the same form.

Fixture homepage:

```
+------------------------------+
| Abindran Blog                |
| Home Series Tags Search (icon|
| theme toggle)                |
| intro bio, when bio is set   |
+------------------------------+
| Series                       |
| Fixture series               |
| 2026-12-18                   |
| A fixture series for tests.  |
| 3 chapters                   |
+------------------------------+
| Post                         |
| Fixture post                 |
| 2026-12-02                   |
| A fixture post for tests.    |
+------------------------------+
| Note                         |
| Fixture note                 |
| 2026-11-02                   |
| A fixture note for tests.    |
+------------------------------+
| Newsletter                   |
| Get notified when new posts  |
| and series are published.    |
| Email [____] [Subscribe]     |
+------------------------------+
| Home Series Tags Search      |
| abindran.com                 |
+------------------------------+
```

Post, Note, or chapter:

```
+------------------------------+
| Post                         |
| Fixture post                 |
| 2026-12-01   2026-12-02      |
| n min read                   |
| [view count slot, hidden]    |
| linux   systems              |
+------------------------------+
| body, code [Copy], math,     |
| diagram or the fallback      |
+------------------------------+
| Comments, only when Giscus   |
| is configured                |
| Newsletter                   |
| Get notified when new posts  |
| and series are published.    |
| Email [____] [Subscribe]     |
+------------------------------+
```

Series landing and chapter navigation:

```
+------------------------------+
| Series                       |
| Fixture series               |
| 3 chapters                   |
| 1. Part one                  |
| 2. Part two                  |
| 3. Part three                |
+------------------------------+

+------------------------------+
| Fixture series               |
| Part 2                       |
| [Previous] [Series] [Next]   |
| chapter body                 |
+------------------------------+
```

iPhone Keystatic, Phase A. Desktop uses the same blocks,
stacked the same way.

```
+------------------------------+
| Abindran Blog                |
| [Publish]                    |
| Title  [________________]    |
| Slug   [________________]    |
| Description [___________]    |
| Tags   [________________]    |
| Body                         |
| [                        ]   |
| Image  [Upload]              |
| [Publish]                    |
| [Discard draft]              |
| status text                  |
+------------------------------+
```

Phase B adds this drawer on the same page. It is not in
Phase A. The drawer is a collapsible `<details>` inside
the companion panel, which mounts only on post, note, and
chapter create or item routes.

```
+------------------------------+
| Previews (details/summary)   |
| Companion [______________]   |
| Dev.to            count      |
| https://blog.../posts/x/     |
| [Cross-post]                 |
| X                 40/280     |
| [Post]                       |
| Medium            copy       |
| [Copy]                       |
| Telegram          N/4096     |
| [Post]                       |
| WhatsApp          N          |
| [Copy] [Share]               |
+------------------------------+
```

The drawer lists Dev.to, Hashnode, Medium, X, LinkedIn,
Bluesky, Reddit, Telegram, and WhatsApp. Each row shows
the preview text, the count against the limit, and the
canonical URL. Dev.to and Hashnode use the button
`Cross-post`. X, Bluesky, and Telegram use `Post`. Medium,
LinkedIn, and Reddit use `Copy`. WhatsApp uses `Copy` plus
a WhatsApp-only `Share`. Telegram and WhatsApp preview the
community announcement (title, companion hook, canonical,
optional tags) from `006-telegram-whatsapp-distribute`
(`REQ-TELE-001`, `REQ-TELE-002`, `REQ-WAHELP-001`), not
the companion-only string used by X and Bluesky.

## Analytics

### D1 schema

Database name `abindran-blog`. Binding name `DB` on the
Pages project `abindran-blog`. SQL file
`apps/blog/migrations/0001_init.sql`:

```sql
CREATE TABLE views (
  slug TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 0 CHECK (count >= 0)
);

CREATE TABLE newsletter_subscribers (
  email TEXT PRIMARY KEY,
  status TEXT NOT NULL CHECK (status IN ('pending', 'confirmed')),
  created_at TEXT NOT NULL,
  confirmed_at TEXT
);

CREATE TABLE newsletter_tokens (
  token_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  FOREIGN KEY (email) REFERENCES newsletter_subscribers (email)
);

CREATE TABLE rate_limits (
  bucket TEXT NOT NULL,
  key_hash TEXT NOT NULL,
  window_start TEXT NOT NULL,
  count INTEGER NOT NULL CHECK (count >= 0),
  PRIMARY KEY (bucket, key_hash, window_start)
);
```

Handlers talk to a store interface. The D1 adapter runs
this SQL. The in-memory adapter follows the same rules and
is used only when `locals.runtime.env.DB` is missing and
either `import.meta.env.DEV` or `process.env.CI` is true.
It resets when the process exits. In any other runtime, a
missing `DB` writes nothing: `POST /api/views/` returns
204, `GET /api/views/<collection>/<slug>/` returns 200
`{ "count": 0 }`, and newsletter subscribe uses the 502
row in [Newsletter](#newsletter).

`pnpm --filter @abindran/blog d1:migrate` applies the file
when the binding is configured. When it is not, the script
prints `d1:migrate: DB binding is not configured` and
exits 0.

`scripts/blog/view-manifest.ts` uses Node built-ins only.
It reads `posts/*.mdx` and `notes/*.mdx` under the content
root (`BLOG_CONTENT_ROOT`, or `apps/blog/src/content`).
Frontmatter is the text between the first line `---` and
the next line `---`. An entry with `draft: true` is
skipped. Chapters are not included. An empty directory
writes `[]`. It writes a sorted
JSON array of `posts/<slug>` and `notes/<slug>` to
`--out`, default
`apps/blog/src/generated/view-slugs.json`, UTF-8, LF, one
trailing newline. `apps/blog` `dev`, `build`, and
`typecheck` run it before `astro`. Handlers import that
JSON. They do not read the disk on a request. The
directory is gitignored.

No analytics row stores a cookie, an IP, an email, or a
user agent. The IP is `CF-Connecting-IP`, or `127.0.0.1`
when that header is missing. The raw IP is not written to
D1, logs, or the response. Newsletter rows store the email
because double opt-in requires it. They do not store an
IP. Every stored timestamp is UTC
`YYYY-MM-DDTHH:MM:SSZ`. Rate-limit rows older than 48
hours are deleted at the start of a request.

The rate-limit key is the first 32 hex characters of
SHA-256 over the key material, joined by `\n`.
`window_start` is the UTC timestamp of the window floor.

| Bucket | Key material | Window | Limit |
| --- | --- | --- | --- |
| `views-burst` | IP, User-Agent | 60 seconds | 30 |
| `views-day` | IP, User-Agent, slug | UTC date | 1 |
| `newsletter-hour` | IP, User-Agent | 60 minutes | 5 |
| `newsletter-email-day` | the lower-cased email | UTC date | 3 |

A client is a bot when the User-Agent is missing, empty, or
contains one of these substrings, compared in lower case:
`bot`, `crawl`, `spider`, `slurp`, `preview`, `wget`,
`curl`, `python-requests`, `facebookexternalhit`,
`whatsapp`, `telegrambot`, `slackbot`, `discordbot`,
`pingdom`, `uptimerobot`. A request whose `Purpose` or
`Sec-Purpose` header contains `prefetch` is treated as a
bot for `POST /api/views/`.

`POST /api/views/` checks the burst limit, then the bot
rule, then the body, then the manifest, then the day
limit. A burst failure is 429 and does not increment. A
bot or prefetch is 204 and does not increment. A day limit
that is already used returns 200 with the current count
and does not increment. `GET` checks the burst limit, then
the slug, then the manifest. It never increments.

### `POST /api/views/`

JSON body, at most 1024 bytes, keys exactly `slug`.
`Content-Type` must be `application/json`. `slug` matches
`^(posts|notes)/[a-z0-9]+(?:-[a-z0-9]+)*$` and is in the
manifest. `Cache-Control: no-store`. No `Set-Cookie`.

| Status | When | Body |
| --- | --- | --- |
| 200 | Counted, or already counted today for this key and slug | `{ "count": <integer> }` |
| 204 | Bot or prefetch | empty |
| 400 | Bad JSON, wrong keys, or bad slug | `{ "error": "invalid_slug" }` or `{ "error": "invalid_body" }` |
| 404 | Slug not in the manifest | `{ "error": "not_found" }` |
| 415 | Wrong content type | `{ "error": "invalid_body" }` |
| 429 | Burst limit | `{ "error": "rate_limited" }` |

A deduped 200 does not increment. A 204 does not increment.

### `GET /api/views/<collection>/<slug>/`

The joined slug uses the same pattern and manifest. It does
not increment. Bots may read. The burst limit applies.

| Status | When | Body |
| --- | --- | --- |
| 200 | Known slug | `{ "count": <integer> }` |
| 400 | Bad slug | `{ "error": "invalid_slug" }` |
| 404 | Not in the manifest | `{ "error": "not_found" }` |
| 429 | Burst limit | `{ "error": "rate_limited" }` |

The entry byline contains
`<span data-view-count hidden></span>` on Posts and Notes
only. `apps/blog/src/scripts/views.ts` exports the parser.
The page script sends `POST /api/views/` with
`Content-Type: application/json` and
`{ "slug": "posts/<slug>" }` or `notes/<slug>`. On 200 it
sets the text to `<n> views` or `1 view` and removes
`hidden`. On 204, a network error, or any other status,
the span stays hidden. The script catches errors and does
not call `console`. The title does not move.

## Newsletter

`POST /api/newsletter/subscribe/` accepts JSON
`{ "email", "company" }` or a form body with those names.
The form is `method="post"`
`action="/api/newsletter/subscribe/"`. `company` is the
honeypot. The field is in the DOM with the `hidden`
attribute, `tabindex="-1"`, and `autocomplete="off"`.
Email is trimmed and lower-cased, at most 254 characters,
and must match `^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$`.
The page script listens for `submit`, calls
`preventDefault`, and sends JSON to that same path. With
the script not run, the browser sends the form body and
follows the 303. A failed `fetch` sets the live region to
`The signup could not be sent. Try again later.` and does
not throw.

Request order: parse the body, count the request against
both newsletter limits, then apply the honeypot, the email
check, and the subscribe rules. A rate-limited request
returns 429 and does not store or send. An unsupported
content type is 400 with
`The signup could not be sent. Try again later.`

| Status | When | Client-visible result |
| --- | --- | --- |
| 202 | Valid email, including an address that is already pending or confirmed, and including a non-empty honeypot | JSON `{ "message": "Check your email to confirm." }`. Form posts `303` to `/newsletter/check-email/` |
| 400 | Invalid email | `{ "message": "Enter a valid email address." }`. Form posts `303` to `/newsletter/rejected/` |
| 429 | Rate limit | `{ "message": "Try again later." }`. Form posts `303` to `/newsletter/try-later/` |
| 502 | Resend is configured and the confirmation send fails, or production has no `DB` binding | `{ "message": "The signup could not be sent. Try again later." }`. Form posts `303` to `/newsletter/try-later/` |

A non-empty honeypot stores nothing and sends nothing, and
still returns the 202 message. A confirmed address stores
nothing new and sends nothing, and still returns the 202
message. A pending address with an unexpired token does the
same. A pending address with an expired token replaces the
token, sends one new confirmation, and returns the 202
message. Responses do not say whether the address exists.

The token is 32 random bytes, base64url, no padding (43
characters). D1 stores SHA-256 of the token, not the raw
token. TTL is 48 hours. The email is plain text:

```
Confirm your subscription to Abindran Blog.

https://blog.abindran.com/api/newsletter/confirm/?token=<token>

If you did not ask for this, ignore this email.
```

Subject: `Confirm your subscription`. From: `RESEND_FROM`.
The send is `POST https://api.resend.com/emails`.

`GET /api/newsletter/confirm/?token=`:

| Result | Response |
| --- | --- |
| `Purpose` or `Sec-Purpose` contains `prefetch` | Do not change a row and do not delete the token. `302` to `/newsletter/confirm-failed/` |
| Token matches `^[A-Za-z0-9_-]{43}$`, hash is stored, and `expires_at` is in the future | Set `status` to `confirmed`, set `confirmed_at`, delete the token, `302` to `/newsletter/confirmed/` |
| Missing, malformed, unknown, expired, or already used | `302` to `/newsletter/confirm-failed/` |

After a local confirm, the adapter adds the contact to the
Resend audience `RESEND_AUDIENCE_ID` with
`POST https://api.resend.com/audiences/<id>/contacts`. A
failure of that call does not change the 302. Stderr gets
`newsletter: audience update failed` with no email address.

When `RESEND_API_KEY`, `RESEND_FROM`, or
`RESEND_AUDIENCE_ID` is empty, the mailer is the in-memory
sink. It records `{ to, subject, text }` and the audience
add. It makes no network call. The HTTP results stay the
same. The token appears only in the email body or the sink,
never in the JSON response.

The homepage and every entry page include the form. The
live region is `aria-live="polite"`. The handler does not
write the query string or the raw token to a log line.

## CMS

Dependencies, exact versions at implementation, reviewed in
that pull request: `@keystatic/core`, `@keystatic/astro`,
`@astrojs/react`, `react`, `react-dom`, `@astrojs/mdx`,
`astro-expressive-code`, `katex`, `mermaid`, and
`pagefind`. Phase B also adds `@codesandbox/sandpack-react`.
Config file: `apps/blog/keystatic.config.ts`. Collections
match [Content](#content). The body field on Posts, Notes,
and Chapters is MDX. The config does not use Markdoc.
Series has no body field. A Chapter form also has Series
and Order. The admin home lists Posts, Notes, Series, and
Chapters.

Image fields on Posts, Notes, and Chapters store files
under `apps/blog/src/assets/uploads/<id>/`. Allowed types
are PNG, JPEG, WEBP, and GIF. Max size is 2 MiB. Alt text
is required, 1–200 characters. Anything else fails the
field with `Use a PNG, JPEG, WEBP, or GIF under 2 MB.` or
`Add a description of the image.`

The preview is a region inside the CMS, not a public URL.
A draft has no public page. The region shows the title,
each image with its alt text, and the body text. Series
shows the title and description and no body.

Storage is `local` when `import.meta.env.DEV` is true, and
`github` with repo `abindran/abindran.com` in a production
build. GitHub mode uses the server-only secrets the pinned
Keystatic release documents
(`KEYSTATIC_GITHUB_CLIENT_ID`,
`KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`).
Those values are never `PUBLIC_` and never sent to the
client bundle.

The admin page links `public/cms.webmanifest` and
`/cms-icon.png`. The manifest `name` is
`Abindran Blog CMS`, `short_name` is `Blog CMS`,
`start_url` and `scope` are `/keystatic/`, and `display` is
`standalone`. It has no `theme_color` and no
`background_color`. The icon is a 512×512 PNG from the OG
generator with title `Abindran Blog` and badge `Blog`.
Keystatic `ui.brand.name` is `Abindran Blog`. The page
sets `apple-mobile-web-app-capable` and
`mobile-web-app-capable`. Reader pages do not link the
manifest.

Controls this feature adds are a `button`, `a`, `input`,
`textarea`, `select`, or a `label` wrapped around one of
those. No action this feature adds exists only on hover.
A Keystatic control must activate on click or tap. If the
pinned release has a hover-only control, implementation
stops and asks. It does not restyle that control with a
new token. At the iPhone 15 viewport,
`document.documentElement.scrollWidth` is less than or
equal to `clientWidth`.

### Drafts

`apps/blog/src/cms/drafts.ts` exports `saveDraft`,
`loadDraft`, `discardDraft`, and `isBrowserDraftNewer`.
Database `abindran-cms`, store `drafts`, key `id`. The
record is `{ id, collection, slug, title, description,
body, tags, updatedAt }`. `collection` is taken from the
Keystatic route (`posts`, `notes`, or `chapters`). `tags`
is the comma-joined list of `Tag` field values.
`localStorage` key `abindran-cms-draft:<id>` holds the
same JSON. `abindran-cms-draft-index` lists the ids.
`input` and `change` on an entry create or edit route read
the fields by their accessible names (`Title`, `Slug`,
`Description`, `Tag`, `Body`, and on a chapter `Series`
and `Order`) and schedule a save at 300ms. The save writes
IndexedDB, then localStorage. If IndexedDB rejects, the
localStorage write still runs. If localStorage throws, the
IndexedDB record still stands. If both reject, the status
region shows `Draft was not saved.` Reload reads IndexedDB
first, then localStorage. Restore runs only when
`isBrowserDraftNewer` is true against the form `Updated`
value when that stamp is present. When `Updated` is empty
(new create), any stored draft restores. A restore writes
title, slug, description, tags, and body into Keystatic's
React inputs (native value setters plus `input`/`change`,
and an `input` event on the MDX editor) and shows
`Restored unsaved draft.` `Discard draft` deletes both
copies and restores the saved entry or an empty form.
`Publish` clears the browser draft when the Keystatic
submit control is activated (optimistic clear before
Keystatic confirms the write). A failed Publish before
that activation keeps the draft. A Keystatic validation
failure after the click can leave the draft cleared; that
matches the Gate 10 Nit on optimistic Publish.

### Publish

The two `Publish` buttons submit the Keystatic save. In
GitHub mode that save commits the entry to `main`. In
local mode it writes the content file. There is no second
confirmation button and no `window.confirm`. If the pinned
release always opens a confirm dialog on save,
implementation stops and asks. The status region
`role="status"` shows `Publishing…`, then `Committed.` in
production or `Saved locally.` in local mode. A failure
shows `Publish failed. ` plus the storage error. The same
`Publish` control remains. See [OQ-1](#oq-1). The
production target this draft uses is a commit to `main`
by the owner's GitHub session, with no deploy.

If the pinned `@keystatic/astro` release does not set an
OAuth `state` and a session cookie on Cloudflare Pages, the
implementation stops and asks the owner. It does not add a
second login.

### Keystatic on Cloudflare Pages

Production GitHub storage sets `pathPrefix: "apps/blog"` in
`apps/blog/keystatic.config.ts` so commits land under the
blog app. `apps/blog/src/worker.ts` is the Cloudflare
adapter `workerEntryPoint`: it copies string bindings into
`process.env`, then answers Keystatic paths that lack a
trailing slash with `308` to the slashed URL before the
Astro handler runs. Vite in `apps/blog/astro.config.mjs`
aliases `astro:env/server` to
`apps/blog/src/lib/astro-env-server.ts` and patches Astro's
`isNode` check so Cloudflare Workers is not treated as
Node (avoids SSR HTML serializing as `[object Object]`).
`apps/blog/wrangler.toml` is local/`pages dev` config only:
`compatibility_date`, `nodejs_compat`,
`disable_nodejs_process_v2`, and the `DB` D1 binding. It
does not set `pages_build_output_dir`; release still
deploys `apps/blog/dist` with Wrangler Pages Direct Upload.
`apps/blog/src/middleware.ts` rewrites Keystatic and
Keystatic API paths without a trailing slash to the
slashed form, injects the fingerprinted companion assets
(see [Companion panel](#companion-panel)), the CMS
manifest and icon, and strips a trailing slash from the
browser history under `/keystatic/` via
`history.replaceState` so client routes match. Keystatic
HTML responses set `Cache-Control: no-store`. Release
passes `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` (and the public
Giscus vars) into the blog build from repository variables.
Playwright adds `wrangler pages dev` for the built blog on
`127.0.0.1:8788` beside `astro dev` on `4814`.

### Companion panel

`apps/blog/public/cms.js` mounts only on post, note, and
chapter create or item routes. Dashboard and login stay
without `[data-cms-tools]`. Structural styles live in
`apps/blog/src/styles/cms.css`. With owner-supplied tokens,
that sheet uses generated custom properties for surface
background, text, borders, radius, compact toolbar padding
and gap, and `min-height: var(--spacing-touch)` on Publish,
Discard draft, and platform action buttons, plus a
collapsible Previews `<details>` drawer in light and dark
(`prefers-color-scheme`). The panel keeps Publish at the
top and Publish plus Discard draft in the bottom action
row. `syncCmsAssets` in
`scripts/blog/view-manifest.ts` (also exported as
`syncCmsCss`) concatenates
`packages/design-tokens/generated/tokens.css` ahead of
`cms.css`, writes content-hashed
`apps/blog/public/cms.<hash>.css` and
`apps/blog/public/cms.<hash>.js`, deletes prior hashed
copies and any plain `cms.css`, and writes
`apps/blog/src/generated/cms-assets.ts` with `cssHref`,
`jsHref`, and `sha384-…` SRI digests. Middleware imports
that module through `apps/blog/src/lib/cms-shell.ts` and
injects:

```
<link rel="stylesheet" href="/cms.<hash>.css" integrity="sha384-…" crossorigin="anonymous" />
<script src="/cms.<hash>.js" integrity="sha384-…" crossorigin="anonymous" defer></script>
```

`injectCmsShell` places the stylesheet and other head tags
inside `<head>` (before `</head>`, or by opening a
`<head>` after `<html>` / `<!DOCTYPE html>` when missing).
The deferred companion script is injected before
`</body>` (or appended when `</body>` is missing). It
NEVER inserts tags before `<!DOCTYPE html>`.
`apps/blog/public/_headers` sets
`Access-Control-Allow-Origin: *` and
`Cache-Control: public, max-age=31536000, immutable` on
`/cms.*.css` and `/cms.*.js` so SRI with
`crossorigin="anonymous"` can load on Pages. Local
`astro dev` adds the same CORS header through the Vite
`cms-asset-cors` plugin. Previews is a collapsible
`<details>` drawer. Keystatic Playwright suites share
`automation/blog/keystatic-lock.ts` so parallel projects do
not race the local content tree.

Playwright CMS tests use `astro dev` on `127.0.0.1:4814`.
`playwright.config.ts` adds that `webServer` beside the
static entries and the Pages `wrangler pages dev` server on
`8788`. The Astro command is
`pnpm --filter @abindran/blog dev -- --host 127.0.0.1 --port 4814`.
The ready URL is `http://127.0.0.1:4814/keystatic/`, which
answers 200 or 302 in local mode. `automation/fixtures.ts`
gains `blogFixtures`: root `tests/fixtures/blog-dist`,
port `4813`, origin `https://blog.abindran.com`. The
`REQ-HAR-006` webServer test is updated to expect static
ports 4810, 4811, 4812, and 4813, plus the dev command on
4814 and Pages on 8788. CI does not complete the GitHub
OAuth flow.

## Distribution

Phase B. Nothing in publish, save, or build calls these
routes. The owner activates one platform control, or a
control that sends only the platforms the owner checked.
Each platform is one `POST`. One platform's result does not
change another's row.

Body JSON, keys `collection`, `slug`, `title`, `markdown`,
`tags`, `companion`. `markdown` is at most 100000
characters. `companion` is at most 10000. The server
rebuilds `canonical_url` from the collection and slug under
`https://blog.abindran.com` and the [URL rule](#url-rule).
A client-supplied canonical that differs is
`400` `{ "error": "canonical_mismatch" }`. Auth: in
production the Keystatic session cookie documented by the
pinned release must be present, and header
`x-abindran-csrf` must equal the `abindran_csrf` cookie
(`SameSite=Strict`, `Secure` in production). Local dev
accepts the CSRF pair from `127.0.0.1` or `localhost`
without a GitHub session. Failure is
`401` `{ "error": "unauthorized" }` and makes no outbound
call.

| Platform | Mode when configured | Limit | Button |
| --- | --- | --- | --- |
| Dev.to | API, below | title 128 code points | `Cross-post` |
| Hashnode | API, below | title 150 code points | `Cross-post` |
| Medium | copy only | show the length, do not call an API | `Copy` |
| X | API, below | companion 280 code points | `Post` |
| LinkedIn | copy only | companion 3000 code points | `Copy` |
| Bluesky | API, below | companion 300 grapheme clusters | `Post` |
| Reddit | copy only | title 300 code points, body 10000 code points | `Copy` |
| Telegram | API, below | announcement 4096 code points | `Post` |
| WhatsApp | copy / share only | show announcement length, no API limit | `Copy` + `Share` |

Article copy text is the title, a blank line, the
markdown, a blank line, and the canonical URL. Companion
copy text is the companion, with the canonical URL
appended when it is missing. Dev.to sends at most 4 tags
and drops the rest. Hashnode sends every tag.

Dev.to: `POST https://dev.to/api/articles` with header
`api-key: DEVTO_API_KEY` and `Content-Type: application/json`.
Body `{ "article": { "title", "body_markdown", "canonical_url", "published": true, "tags" } }`.
The success URL is the article `url`.

Hashnode: `POST https://gql.hashnode.com` with
`Authorization: Bearer <HASHNODE_TOKEN>` and
`Content-Type: application/json`. Follow one redirect.
The `query` is
`mutation PublishPost($input: PublishPostInput!) { publishPost(input: $input) { post { url } } }`.
`variables.input` is `publicationId`
(`HASHNODE_PUBLICATION_ID`), `title`, `contentMarkdown`,
`originalArticleURL` set to the canonical URL, and `tags`
as `{ "slug": "<tag>" }` for each tag. The success URL is
`data.publishPost.post.url`. A GraphQL `errors` array is a
failed call. This path does not call `createDraft`.

X: OAuth 1.0a User Context with four Cloudflare Pages
secrets — `X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN`,
and `X_ACCESS_TOKEN_SECRET` — as shipped by
`005-x-persistent-auth` (`REQ-XAUTH-001`,
`REQ-XAUTH-002`). X is configured only when all four are
non-empty after trim. There is no OAuth 2.0 bearer path
and no `AAAAAAAAAAAAAAAAAAAAA` app-only prefix rejection.
`POST https://api.x.com/2/tweets` with
`content-type: application/json`, body
`{ "text": "<companion>" }`, and an `Authorization`
header produced by Web Crypto HMAC-SHA1 signing
(RFC 5849). The success URL is
`https://x.com/i/web/status/<data.id>`.

Bluesky: `POST https://bsky.social/xrpc/com.atproto.server.createSession`
with `{ "identifier": BLUESKY_IDENTIFIER, "password": BLUESKY_APP_PASSWORD }`.
Then `POST https://bsky.social/xrpc/com.atproto.repo.createRecord`
with `Authorization: Bearer <accessJwt>`. The body `repo`
is the session `did`, `collection` is `app.bsky.feed.post`,
and `record` is `$type` `app.bsky.feed.post`, `text` the
companion, and `createdAt` the UTC request time. Tests
pass a fixed clock. The success URL is
`https://bsky.app/profile/<handle>/post/<rkey>`, where
`rkey` is the last segment of the returned `uri`.

Telegram and WhatsApp: community announcement distribute
as shipped by `006-telegram-whatsapp-distribute`
(`REQ-TELE-001`, `REQ-TELE-002`, `REQ-WAHELP-001`). The
announcement is `title`, a blank line, the raw body
`companion` (not `companionCopy`), a blank line, and the
canonical URL, plus an optional blank line and `#tag`
line from body tags. Telegram uses Cloudflare Pages
secrets `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`. It is
configured only when both are non-empty after trim.
`POST https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/sendMessage`
with `content-type: application/json` and body
`{ "chat_id": "<TELEGRAM_CHAT_ID>", "text": "<announcement>" }`
(`chat_id` as a JSON string; no `parse_mode`). On accept,
`202` with a non-empty Telegram message or chat URL.
Unconfigured or failed Telegram returns copy / fallback
with the announcement as `text`. Configured Telegram over
4096 announcement code points returns `400` `over_limit`
with no outbound call. WhatsApp is always copy/share only:
`200` with the announcement as `text`, no WhatsApp secret,
and no outbound WhatsApp host. The CMS WhatsApp row adds
`Share` via `https://wa.me/?text=<urlencoded announcement>`.

Counts use Unicode code points, except Bluesky, which uses
`Intl.Segmenter` grapheme clusters. If the companion text
does not contain the canonical URL, the payload appends a
newline and the URL, and the count includes that append.
Telegram and WhatsApp count the final announcement string
instead; they do not append a second canonical via
`companionCopy`.

| HTTP | Body | When |
| --- | --- | --- |
| 202 | `{ "mode": "api", "status": "published", "url": "<platform url>" }` | API platform, secrets present, remote accepts |
| 200 | `{ "mode": "copy", "status": "copy", "text", "canonical_url" }` | Copy-only platform, or API platform with a secret missing |
| 200 | `{ "mode": "copy", "status": "fallback", "text", "canonical_url", "error" }` | API platform call failed. `error` has no secret |
| 400 | `{ "error": "over_limit", "text", "canonical_url" }` | API platform over its limit. No outbound call |
| 400 | `{ "error": "canonical_mismatch" }` or `{ "error": "invalid_body" }` | Validation |
| 401 | `{ "error": "unauthorized" }` | Auth |

Copy-only platforms still return 200 when the text is over
the limit. The preview row shows `Over the limit`,
disables that platform's API button, and shows `Copy`.
The copy button stays enabled. Blog publish does not
check these limits.

Dev and CI omit the secrets, so every platform takes the
copy path and performs no network call. A test can inject a
fake fetch that returns a remote error and assert the
fallback body.

## OG images

`scripts/og/generate.ts` runs at the start of `dev` and
`build` for both apps. It writes PNG files to
`apps/<app>/public/og/` and writes `apps/blog/public/cms-icon.png`.
`apps/*/public/og/` is gitignored. The CMS icon is
generated, not hand-authored. The script may import
`@resvg/resvg-js`. It renders an SVG and rasterizes it.
Same title, same badge, and same `tokens.json` produce the
same bytes. No network, no clock, no randomness.

| Page | File |
| --- | --- |
| `/` | `/og/home.png` |
| any other page | `/og/` plus the page path with the trailing slash removed and `/` replaced by `--`, plus `.png` |

The PNG is exactly 1200 by 630, except the CMS icon, which
is 512 by 512. Each OG PNG is at most 200 KiB. SVG text is
the page title, truncated to 80 code points plus `...` when
truncated, and a second line with the entry-type badge or
the display brand `Abindran Blog`. Characters that are
special in XML are escaped.

While `color.background` or `color.text` is absent, the SVG
sets no `fill`, `color`, `stroke`, `stop-color`, or
`style`. `scripts/og/generate.ts` contains no hex literal,
no `rgb(`, no `hsl(`, and no CSS named color. The title is
an SVG `text` element. The rasterizer's default paint is
the pre-token image. The generator does not add a color
literal to make that image more readable. When both leaves
exist, those strings are the background and the text
paint, and the source still has no color literal of its
own. While `fontFamily` has no leaf whose value is a
repository-relative font file, the SVG sets no
`font-family`. Resvg's bundled font is the rasterizer
default. A test asserts the empty-token source has no
color literal, and it pins the byte hash of that image
for the title `Abindran Blog`.

Every public HTML page emits:

- `meta property="og:title"`, `og:description`, `og:url`
  (the canonical), `og:image` (absolute `https` URL of the
  PNG), `og:type` (`article` for a Post, Note, or chapter,
  otherwise `website`)
- `meta name="twitter:card" content="summary_large_image"`
  and `twitter:title`, `twitter:description`, `twitter:image`

`og:title` equals the document title. `og:description`
equals the meta description. The image URL returns 200
with a PNG content type from the built site.

## SEO budgets

`pnpm seo:check` is `pnpm build`, then
`pnpm --filter @abindran/blog build:fixture`, then
`pnpm seo:test`. `build:fixture` sets `BLOG_CONTENT_ROOT`
to `tests/fixtures/blog-content` and `BLOG_PROFILE` to
`tests/fixtures/blog-profile.json`, runs the view-manifest
script and the OG generator, then
`astro build --config astro.fixture.config.mjs`. That
config spreads `astro.config.mjs` and sets `outDir` to
`../../tests/fixtures/blog-dist`. `content.config.ts`
reads `BLOG_CONTENT_ROOT` for the glob base and otherwise
uses `src/content`. The fixture build does not replace
`apps/blog/dist`. The fixture server is Playwright site
`blogFixtures` at port `4813`, origin
`https://blog.abindran.com`, crawled in its own test so it
does not share an origins set with `apps/main`. The real
`apps/blog` and `apps/main` crawl stays the 001 test and
must still pass with zero published entries.

New failure codes, same line format as `REQ-HAR-010`:

| Code | Rule |
| --- | --- |
| `SEO_OG_MISSING` | A public HTML page lacks one of the OG or Twitter tags, or a value is empty |
| `SEO_OG_IMAGE` | The image is missing, not a 200 PNG, not 1200×630, or larger than 200 KiB |
| `SEO_JSONLD_INVALID` | A required JSON-LD block is missing, not parseable, or lacks a required field |
| `SEO_RSS_INVALID` | `/rss.xml` is missing, not 200, not RSS 2.0, or an item link is not canonical |
| `SEO_RSS_LINK_MISSING` | A homepage lacks the RSS autodiscovery link |
| `SEO_ASSET_BUDGET` | A budget in the table below is exceeded |
| `SEO_CWV_LCP` | Lab LCP above 2500 ms |
| `SEO_CWV_CLS` | Lab CLS above 0.1 |
| `SEO_CWV_INP` | Lab interaction above 200 ms |

Lab metrics run in the `seo` project by navigating the
page. They are not field data. The page records them with
`PerformanceObserver`. LCP is the `startTime` of the last
`largest-contentful-paint` entry. A page with no such
entry fails `SEO_CWV_LCP`. CLS is the sum of
`layout-shift` values whose `hadRecentInput` is false.
LCP and CLS are recorded on each crawled HTML page of both
real sites and of the fixture site. The analytics API is
not running on the static server, so the view-count
fallback is what CLS measures. The INP sample is the
maximum `duration` of `event` entries named `click` from
one click on the theme toggle, and, on the fixture post,
one click on `Copy`. Above 200 ms fails `SEO_CWV_INP`. A
missing click sample fails that code.

| Budget | Limit |
| --- | --- |
| LCP | ≤ 2500 ms |
| CLS | ≤ 0.1 |
| INP sample | ≤ 200 ms |
| Gzip size of same-origin JS plus inline scripts, on every public HTML page except `/search/` | ≤ 20 KiB |
| Gzip size of `apps/blog/src/styles/**/*.css` plus `tokens.css` | ≤ 15 KiB |
| Homepage HTML on the real site | ≤ 30 KiB |
| Fixture homepage HTML | ≤ 80 KiB |
| OG PNG | 1200×630 and ≤ 200 KiB |
| Content image file | ≤ 2 MiB, and the element has `width` and `height` |
| Font file requests while `fontFamily` is empty | 0 |

`/search/` is the only page that may request `/pagefind/`.
A Post or Note page that references `giscus.app`,
`pagefind`, `sandpack`, or `godbolt` in the initial HTML
fails `SEO_ASSET_BUDGET`, except a configured Giscus script
that is outside `<head>` and is `async` or `defer`. The
fixture build does not set Giscus, so the fixture post has
no Giscus URL. No third-party script is render-blocking in
`<head>`.

JSON-LD is one `application/ld+json` script whose keys are
serialized in a stable order.

| Page | Required nodes |
| --- | --- |
| Both homepages | `Person` `@id` `https://abindran.com/#person`, `name` and `url` `https://abindran.com/` and `sameAs` from the profile. `WebSite` with that site's origin and `name` |
| Post or chapter | `BlogPosting` with `headline`, `description`, `datePublished`, `dateModified`, `author` `@id`, `mainEntityOfPage` canonical, `image` |
| Note | `Article` with the same fields |
| Entry, series landing, tag page | `BreadcrumbList` with the items in [Page metadata](#page-metadata) |

`dateModified` equals `updatedAt` or else `publishedAt`.
The two homepages emit the same `Person` object.

`/rss.xml` is RSS 2.0, `Content-Type`
`application/rss+xml; charset=utf-8`. Channel title and
description `Abindran Blog`, link
`https://blog.abindran.com/`, self link
`https://blog.abindran.com/rss.xml`. Items are
published posts, notes, and chapters, not series landings.
A chapter item title is
`<series title> · Part <order>: <chapter title>`. `link`
and `guid` (`isPermaLink` true) are the canonical URL.
`pubDate` is that date at `12:00:00 GMT`. Zero items is
valid. Sitemap and RSS escape `&`, `<`, and `>` in text
nodes. The blog sitemap is the 001 static paths that the
glob still allows, plus every published content path, tag
path, search path, and newsletter utility path. It excludes
drafts, `/keystatic/`, and `/api/`. The main sitemap gains
the same escaping and otherwise stays the 001 glob.

Blog `robots.txt` is the 001 body plus two disallow lines:

```
User-agent: *
Allow: /
Disallow: /keystatic
Disallow: /api
Sitemap: https://blog.abindran.com/sitemap.xml
```

`.gitignore` gains `apps/*/public/og/`,
`apps/blog/public/cms-icon.png`,
`apps/blog/public/cms.css`,
`apps/blog/public/cms.*.css`,
`apps/blog/public/cms.*.js`,
`apps/blog/src/generated/`, and
`tests/fixtures/blog-dist/`.

Main `robots.txt` stays the 001 body. Both homepages, via
`BaseLayout`, include:

```
<link rel="alternate" type="application/rss+xml" title="Abindran Blog" href="https://blog.abindran.com/rss.xml" />
```

## Design

`REQ-DES-001` is the whole visual rule for this feature.

- Do not invent token values in `SDD/design/DESIGN.md` or
  `SDD/design/tokens/tokens.json`. Prose in `DESIGN.md` may
  stay aligned with shipped layout patterns when tokens are
  unchanged.
- Do not add a hex, `rgb(`, `hsl(`, named color, font
  family, spacing scale, radius, breakpoint, shadow, or
  z-index in app or style source.
- Author CSS only in `apps/*/src/styles/*.css` and the
  existing token import. No `<style>` block and no inline
  `style` attribute.
- Token-bearing properties use a generated custom property
  when the token exists. After the owner supplies tokens,
  reader, main, and CMS sheets apply those properties for
  color, type, spacing, radius, and z-index per
  [Theme](#theme).
- Never use `var(--token, fallback)`, literal
  `font-family`, spacing, or radius values in app CSS.
- Vendor CSS that Expressive Code, Pagefind, or
  `@fontsource/*` emits is not copied into `apps/*/src`
  and is not edited. Our theme input still has no hex.
- Tailwind is not installed. See [OQ-4](#oq-4).
- No font file is requested while `fontFamily` is empty.
  When `fontFamily` has leaves, Inter and JetBrains Mono
  load with `font-display: swap` from `@fontsource/*`, and
  each layout preloads the latin `woff2` files so Core Web
  Vitals stay inside the CLS budget.
- The OG generator follows [OG images](#og-images). It
  adds no color literal while a color leaf is absent.

`pnpm design:lint`, `pnpm design:drift`,
`pnpm tokens:check`, `pnpm lint:styles`, and
`pnpm lint:design-values` stay green.

## Fixtures

`tests/fixtures/blog-content/` is the Phase A content root.
It is not copied over `src/content`.

| Entry | Fields |
| --- | --- |
| Post `fixture-post` | title `Fixture post`, description `A fixture post for tests.`, published `2026-12-01`, updated `2026-12-02`, tags `linux` and `systems`, body with a fence `ts title="fixture.ts" {1,3}`, inline math, display math, one valid Mermaid flowchart, one fence whose source is `not mermaid` |
| Note `fixture-note` | title `Fixture note`, description `A fixture note for tests.`, date `2026-11-02`, tag `linux` |
| Series `fixture-series` | title `Fixture series`, description `A fixture series for tests.`, published `2026-10-01`, updated `2026-12-18`, tag `linux` |
| Chapter `part-one` | order 1, title `Part one`, description `The first fixture chapter.`, date `2026-10-01`, no tags |
| Chapter `part-two` | order 2, title `Part two`, description `The second fixture chapter.`, date `2026-11-01`, no tags |
| Chapter `part-three` | order 3, title `Part three`, description `The third fixture chapter.`, date `2026-12-18`, no tags |
| Draft post `fixture-draft` | `draft: true`, title `Fixture draft`, description `A fixture draft for tests.` |

`tests/fixtures/blog-profile.json` is `{ "name": "abindran", "bio": "Fixture intro bio.", "sameAs": [] }`.
The draft is absent from the feed, sitemap, RSS, search,
and as a 200 page. Tag `linux` has count 3: the series,
the post, and the note. Tag `systems` has count 1. The
invalid Mermaid fence shows `Diagram failed to render.`
The valid one is an SVG. The wide-diagram assertion sets
an SVG `width` attribute of 2000 so the figure can scroll
inside itself. That number is not a spacing token. The
iPhone viewport does not scroll the page horizontally.
The visible reading time equals the exported
`readingMinutes` text for that body.

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).
Each requirement keeps the PRD behavior and adds the
contract above. Phase A or Phase B is the first line under
the heading.

### REQ-BLOG-001

Phase A.

The system shall render a unified chronological homepage
feed on `blog.abindran.com` that displays published Posts,
Notes, and one card per Series, in the sort order from
[Feed](#feed), each labeled with a Post, Note, or Series
badge, beneath the intro bio when the profile bio is
non-empty.

- Given the fixture content
- When a reader opens `/`
- Then the intro bio `Fixture intro bio.` is above one list
  whose rows are the Series card `Fixture series` with
  `3 chapters` and date `2026-12-18`, then `Fixture post`,
  then `Fixture note`, and `Fixture draft` is absent

- Given a profile bio of `""` and no published entries
- When a reader opens `/`
- Then the intro paragraph is absent and the page shows
  `No published entries.`

### REQ-BLOG-002

Phase A.

The system shall render a static page for every published
Post, Note, and Series chapter with its body, badge,
published date, updated date when set and different,
reading time, and tag links.

- Given the fixture post
- When a reader opens `/posts/fixture-post/`
- Then the page shows the Post badge, `Fixture post`,
  `2026-12-01`, `2026-12-02`, the reading time, links to
  `/tags/linux/` and `/tags/systems/`, and the body HTML

- Given the fixture note and chapter `part-two`
- When a reader opens `/notes/fixture-note/` and
  `/series/fixture-series/part-two/`
- Then the note shows the Note badge and `2026-11-02`, and
  the chapter shows `Part 2`, `Part two`, and its reading
  time

- Given `fixture-draft`
- When a reader requests `/posts/fixture-draft/`
- Then the response is 404

### REQ-BLOG-003

Phase A.

The system shall render `/series/`, a landing page per
published series, and previous and next links on each
chapter.

- Given the fixture series
- When a reader opens `/series/`, then
  `/series/fixture-series/`, then part 2
- Then the index links to the series, the landing lists
  `Part one`, `Part two`, and `Part three` in that order,
  and part 2 links to part 1, part 3, and
  `/series/fixture-series/`

### REQ-BLOG-004

Phase A.

The system shall emit the same `Person` object on both
homepages, a `WebSite` object on each homepage, and the RSS
autodiscovery link to `https://blog.abindran.com/rss.xml`
on both homepages. The main Blog link stays the 001 href.

- Given both apps built from the committed profile
- When an HTML parser reads both homepages
- Then the `Person` `name` is `abindran`, the `Person`
  `url` is `https://abindran.com/`, each homepage has a
  `WebSite` node whose `url` is that site's origin, and
  both pages contain
  `<link rel="alternate" type="application/rss+xml" ... href="https://blog.abindran.com/rss.xml">`

### REQ-READ-001

Phase A.

WHEN a body contains a fenced code block, the system shall
highlight it with Expressive Code, honor an optional title
and line range, and copy the raw text when the reader
activates `Copy`.

- Given the fixture post fence
- When a reader activates `Copy`
- Then the frame shows the title `fixture.ts`, lines 1 and
  3 are marked and line 2 is not, the clipboard receives
  the raw fence text, and the control's text becomes
  `Copied`

### REQ-READ-002

Phase A.

WHEN a body contains inline or display math, the system
shall emit KaTeX MathML in the static HTML and ship no
client math script.

- Given the fixture post
- When the page is built
- Then the HTML contains MathML for the inline and display
  expressions and no KaTeX script URL

- Given a body with invalid math
- When the site is built
- Then the build exits non-zero and stderr contains
  `blog: <file>: invalid math`

### REQ-READ-003

Phase A.

WHEN a body contains a Mermaid fence, the system shall
render an SVG. IF the fence does not parse or render, THEN
the system shall show the source and
`Diagram failed to render.` without failing the build or
the page.

- Given the fixture post's valid flowchart
- When a reader opens the post on the iPhone viewport
- Then an SVG diagram is visible and
  `scrollWidth <= clientWidth` for the document

- Given the fence whose source is `not mermaid`
- When the site is built and the page is opened
- Then the build exits 0, stderr contains
  `mermaid: <file>: diagram failed to parse`, and the page
  shows `Diagram failed to render.` plus the source

### REQ-READ-004

Phase A.

The system shall render `/tags/` with counts and
`/tags/<tag>/` in feed order.

- Given the fixtures
- When a reader opens `/tags/` and then `/tags/linux/`
- Then `linux` shows count `3`, and the tag page lists
  `Fixture series`, `Fixture post`, and `Fixture note` in
  that order

### REQ-READ-005

Phase A.

The system shall serve Pagefind search of published
entries, with badges and excerpts, and the empty copy
`No matching entries.`

- Given the fixture build
- When a reader submits `Fixture post` on `/search/`
- Then the result links to `/posts/fixture-post/` and shows
  the Post badge

- Given the query `zzzz-no-such-entry`
- When the search page renders
- Then the page shows `No matching entries.`

### REQ-READ-006

Phase A.

The system shall follow the system color scheme until the
reader toggles, then persist that choice, and shall change
theme only through `color-scheme`, `data-theme`, and
generated custom properties.

- Given a dark system scheme and no stored `theme`
- When the reader loads the blog, activates
  `Use light mode`, and reloads
- Then the first load has no `data-theme`, the click sets
  `data-theme` to `light` and stores `light`, and the
  reload keeps `light`

### REQ-READ-007

Phase A.

WHILE the four Giscus variables are set, the system shall
show Giscus on published Posts and Notes and shall sync its
theme with the active scheme. IF any variable is empty,
THEN the system shall omit the widget. IF the script
fails, THEN the system shall show
`Comments are unavailable.`

- Given the four variables and the fixture post
- When the reader toggles the theme
- Then the Giscus frame is present and receives the
  matching `light` or `dark` theme message

- Given all four variables empty
- When the reader opens the fixture post
- Then the HTML has no Giscus script, no comments heading,
  and no page error

- Given the four variables and a blocked Giscus script
- When the reader opens the fixture post
- Then the page shows `Comments are unavailable.` and the
  title `Fixture post`

### REQ-READ-008

Phase B.

WHEN a body includes a Sandpack or Godbolt sandbox, the
system shall load that runtime only after a later scroll
into view or an activation of `Load sandbox`.

- Given `tests/fixtures/blog-phase-b/posts/sandbox-post.mdx`
  with both sandboxes above the fold
- When the page's load event finishes
- Then the HTML has a `Load sandbox` button and no request
  URL contains `sandpack` or `godbolt`

- Given that page
- When the reader activates `Load sandbox` or scrolls while
  the placeholder is in the viewport
- Then that sandbox's runtime loads and the control is
  usable

### REQ-SEO-001

Phase A.

The system shall pre-render each public page with the 001
canonical rule, one title, one meta description, the OG and
Twitter tags in [OG images](#og-images), and a build-time
PNG.

- Given the fixture build
- When the SEO check fetches `/posts/fixture-post/`
- Then the canonical is
  `https://blog.abindran.com/posts/fixture-post/`, the OG
  image URL returns a 1200×630 PNG, and the title and
  description are non-empty and unique

### REQ-SEO-002

Phase A.

The system shall emit the JSON-LD nodes in
[SEO budgets](#seo-budgets) and shall publish
`/sitemap.xml`, `/robots.txt`, and `/rss.xml`.

- Given the fixture build
- When a validator reads the post HTML, the sitemap, the
  robots file, and the RSS file
- Then `BlogPosting` and `BreadcrumbList` parse, the
  sitemap lists the post and not the draft, robots matches
  the blog body in this spec, and the RSS item link equals
  the canonical URL

### REQ-SEO-003

Phase A.

WHEN `pnpm seo:check` runs, the system shall apply the 001
SEO rules and the codes and budgets in
[SEO budgets](#seo-budgets) to every public route of both
apps and of the fixture site. IF a budget or rule fails,
THEN the check exits non-zero.

- Given a fixture post whose meta description is removed
- When `pnpm seo:check` runs
- Then the check exits non-zero and reports that route

- Given a fixture entry page whose same-origin JS gzip size
  exceeds 20 KiB
- When `pnpm seo:check` runs
- Then the check reports `SEO_ASSET_BUDGET`

- Given the fixture homepage
- When the lab navigation finishes
- Then LCP is ≤ 2500 ms and CLS is ≤ 0.1

### REQ-ANA-001

Phase A.

WHEN a non-bot reader opens a published Post or Note, the
system shall increment that slug's D1 count through
`POST /api/views/`, with the bot and rate-limit rules in
[Analytics](#analytics), and shall set no cookie and store
no IP.

- Given an in-memory store and User-Agent `Mozilla/5.0`
- When the client POSTs `{ "slug": "posts/fixture-post" }`
  twice on the same UTC date
- Then the first response is 200 `{ "count": 1 }`, the
  second is 200 `{ "count": 1 }`, and the store holds no IP

- Given User-Agent `curl/8.0`
- When the client POSTs the same slug
- Then the response is 204 and the count stays 0

- Given a runtime that is not dev and not CI, and no `DB`
  binding
- When the client POSTs that slug
- Then the response is 204 and nothing is stored

### REQ-ANA-002

Phase A.

The system shall show the live count on published Posts and
Notes. IF the view request fails, returns 204, or
production has no `DB` binding, THEN the system shall
leave the count hidden and shall not throw.

- Given the fixture post and a 200 `{ "count": 3 }`
- When the page script finishes
- Then the byline shows `3 views`

- Given the view endpoint returns 503, a network error, or
  204
- When the page script finishes
- Then `[data-view-count]` stays hidden, `Fixture post` is
  still in the document, and there is no page error

### REQ-NWS-001

Phase A.

The system shall double-opt-in through Resend, or through
the in-memory sink when Resend is not configured, using the
status table in [Newsletter](#newsletter).

- Given an empty sink and `reader@example.com`
- When the client POSTs that email with `company` `""`
- Then the response is 202 with
  `Check your email to confirm.`, the sink holds one
  confirmation URL, and no row is `confirmed`

- Given that token
- When the client GETs the confirmation URL
- Then the response is 302 to `/newsletter/confirmed/` and
  the subscriber status is `confirmed`

- Given a honeypot `company` of `spam`, a second POST of an
  already confirmed email, an invalid email, and a sixth
  subscribe from the same key in one hour
- When each request is processed
- Then the honeypot and the duplicate both return the same
  202 message and send no new mail, the invalid email
  returns 400, the burst returns 429, and none of the
  bodies say that the address is subscribed

- Given a stored unexpired token
- When a client GETs the confirmation URL with `Purpose:
  prefetch`
- Then the response is 302 to `/newsletter/confirm-failed/`
  and the token is still stored

### REQ-CMS-001

Phase A.

The system shall serve the Keystatic editor on desktop
Chromium and on iPhone WebKit, with touch-operable
controls, no horizontal overflow, image upload, and a
preview of the entry. Companion CSS and JS SHALL be
content-hashed with `sha384` SRI. The stylesheet `<link>`
SHALL be inside `<head>` after `<!DOCTYPE html>`. The
deferred script SHALL load the fingerprinted JS. Hashed
URLs are long-cacheable and immutable while Keystatic HTML
is `no-store`.

- Given `astro dev` on an iPhone 15 WebKit viewport and on
  desktop Chromium
- When the owner creates a Note, uploads a 10 KiB PNG with
  alt text, and looks at the preview
- Then each control is reachable without hover, the
  document does not scroll horizontally, and the preview
  shows the title and the image

- Given a built or synced companion asset set
- When Keystatic HTML is served
- Then the document starts with `<!DOCTYPE html>`, the
  stylesheet `<link>` is inside `<head>` with a
  `/cms.<hash>.css` href and matching `sha384-` integrity,
  and a deferred script uses `/cms.<hash>.js` with its
  matching integrity

- Given `apps/blog/public/_headers`
- When fingerprinted `/cms.*.css` or `/cms.*.js` is
  requested on Pages
- Then `Cache-Control` is
  `public, max-age=31536000, immutable`

### REQ-CMS-002

Phase A.

WHILE a draft is unsaved, the system shall persist it in
IndexedDB and localStorage so a reload restores every
editable field when the browser draft is newer than the
saved entry, until publish or `Discard draft`.

- Given a new Note on the iPhone viewport
- When the owner types `draft body`, waits for the 300ms
  save, and reloads
- Then the body is `draft body` and the page shows
  `Restored unsaved draft.`

- Given a new Note with title, description, tags, and body
- When the 300ms save runs
- Then the stored record `collection` is `notes` and
  `tags` holds the entered tags

- Given that multi-field draft
- When the owner reloads
- Then title, description, tags, and body match the draft
  and the page shows `Restored unsaved draft.`

- Given an edited Note whose form `Updated` is
  `2026-12-19` and a browser draft with an earlier
  `updatedAt`
- When the page reloads
- Then the form keeps the saved entry and does not show
  `Restored unsaved draft.`

- Given the same Note and a browser draft with a later
  `updatedAt`
- When the page reloads
- Then title, description, tags, and body match that draft

- Given that restored draft
- When the owner activates `Discard draft`
- Then the stored record is gone and the body is empty

- Given IndexedDB rejects the write and localStorage
  accepts it
- When the 300ms save runs and the page reloads
- Then the body is restored from localStorage

### REQ-CMS-003

Phase A.

WHEN the owner activates `Publish` once, the system shall
publish without a second confirmation and shall report
`Committed.` or `Saved locally.`, or `Publish failed.`
plus the error.

- Given a valid Note in local mode
- When the owner clicks `Publish` once
- Then no `dialog` event fires, the file is written under
  `src/content/notes/`, and the status is `Saved locally.`

- Given a storage rejection
- When the owner clicks `Publish` once
- Then the status starts with `Publish failed.` and the
  browser draft remains

### REQ-XPOST-001

Phase B.

WHILE an entry is open in the CMS, the system shall show
the nine platform previews with counts, limits, and the
`blog.abindran.com` canonical URL.

- Given a post draft and a companion of 40 code points
- When the owner opens the preview drawer on desktop and on
  the iPhone viewport
- Then each of the nine platforms is visible, X shows
  `40/280` and the button `Post`, Medium shows `Copy`,
  Telegram and WhatsApp show the community announcement
  preview, WhatsApp shows `Share`, and every row shows the
  canonical URL

### REQ-XPOST-002

Phase B.

WHEN the owner triggers an article cross-post, the system
shall send the full markdown and the rebuilt canonical URL
for that platform only. IF the platform is Medium or the
Dev.to or Hashnode secret is missing or the call fails,
THEN the system shall return copy-ready text and shall not
post anywhere else.

- Given `DEVTO_API_KEY` and a published post
- When the owner activates Dev.to
- Then the outbound article `canonical_url` equals
  `https://blog.abindran.com/posts/<slug>/` and Hashnode is
  not called

- Given no Dev.to secret
- When the owner activates Dev.to
- Then the response is 200 `mode` `copy` and no request
  leaves the process

### REQ-XPOST-003

Phase B.

WHEN the owner triggers X, LinkedIn, Bluesky, Reddit,
Telegram, or WhatsApp, the system shall publish or copy
that companion or community announcement independently. A
failed or unconfigured platform returns copy-ready text
and does not change a platform that succeeded.

- Given Bluesky secrets, no X secret, and both triggers
- When both requests finish
- Then Bluesky is `published` or a tested fake success, X
  is `copy`, and each row shows its own result

- Given a Bluesky remote failure
- When the owner triggers Bluesky
- Then the response is 200 `status` `fallback` and includes
  the companion text and the canonical URL

### REQ-DES-001

Phase A.

The system shall introduce no visual token and shall not
edit the design source. Styles use the generated custom
properties when tokens exist, and only the structural CSS
in [Design](#design) while they do not.

- Given empty token objects and the blog and CMS sources
  from this feature
- When `pnpm lint:styles`, `pnpm lint:design-values`,
  `pnpm design:lint`, `pnpm design:drift`, and
  `pnpm tokens:check` run
- Then each exits 0, `SDD/design/` is unchanged, and
  `scripts/og/generate.ts` has no color literal while
  `color` is empty

## Traceability matrix

Tests ship with the implementation that makes the
requirement active. Follow
[traceability](../../_shared/traceability.md).

| REQ | Vitest | Playwright |
| --- | --- | --- |
| `REQ-BLOG-001` | `tests/blog/feed.test.ts` | `automation/blog/feed.spec.ts` |
| `REQ-BLOG-002` | `tests/blog/entry.test.ts` | `automation/blog/entry.spec.ts` |
| `REQ-BLOG-003` | `tests/blog/series.test.ts` | `automation/blog/series.spec.ts` |
| `REQ-BLOG-004` | `tests/blog/identity.test.ts` | `automation/blog/identity.spec.ts` |
| `REQ-READ-001` | `tests/blog/code.test.ts` | `automation/blog/entry.spec.ts` |
| `REQ-READ-002` | `tests/blog/math.test.ts` | `automation/blog/entry.spec.ts` |
| `REQ-READ-003` | `tests/blog/mermaid.test.ts` | `automation/blog/entry.spec.ts` |
| `REQ-READ-004` | `tests/blog/tags.test.ts` | `automation/blog/tags.spec.ts` |
| `REQ-READ-005` | `tests/blog/search.test.ts` | `automation/blog/search.spec.ts` |
| `REQ-READ-006` | `tests/blog/theme.test.ts` | `automation/blog/theme.spec.ts` |
| `REQ-READ-007` | `tests/blog/comments.test.ts` | `automation/blog/comments.spec.ts` |
| `REQ-READ-008` | `tests/blog/sandbox.test.ts` | `automation/blog/sandbox.spec.ts` |
| `REQ-SEO-001` | `tests/seo/blog-rules.test.ts`, `tests/blog/og.test.ts` | `automation/seo/fixtures.spec.ts` |
| `REQ-SEO-002` | `tests/seo/blog-rules.test.ts` | `automation/seo/fixtures.spec.ts` |
| `REQ-SEO-003` | `tests/seo/blog-rules.test.ts` | `automation/seo/seo.spec.ts`, `automation/seo/fixtures.spec.ts` |
| `REQ-ANA-001` | `tests/blog/views.test.ts` | none |
| `REQ-ANA-002` | `tests/blog/views.test.ts` | `automation/blog/views.spec.ts` |
| `REQ-NWS-001` | `tests/blog/newsletter.test.ts` | `automation/blog/newsletter.spec.ts` |
| `REQ-CMS-001` | `tests/blog/cms-config.test.ts`, `tests/blog/cms-routing.test.ts`, `tests/blog/cms-assets.test.ts` | `automation/blog/cms.spec.ts`, `automation/blog/keystatic-pages.spec.ts` |
| `REQ-CMS-002` | `tests/blog/cms-draft.test.ts` | `automation/blog/cms.spec.ts` |
| `REQ-CMS-003` | `tests/blog/publish.test.ts` | `automation/blog/cms.spec.ts` |
| `REQ-XPOST-001` | `tests/blog/preview.test.ts` | `automation/blog/preview.spec.ts` |
| `REQ-XPOST-002` | `tests/blog/distribute.test.ts` | `automation/blog/preview.spec.ts` |
| `REQ-XPOST-003` | `tests/blog/distribute.test.ts` | `automation/blog/preview.spec.ts` |
| `REQ-DES-001` | `tests/styles/design-values.test.ts` | none |

## Owner-only

The agent lists these and does not work around them.

- Approving this spec at Gate 4. Done on 2026-12-18:
  "Defaults, Approved 002". Squash-merge stays with the
  owner.
- Supplying visual tokens and the later visual-theme pass.
- Creating the D1 database `abindran-blog` and the `DB`
  binding on the Pages project `abindran-blog`.
- The Resend domain, `RESEND_API_KEY`, `RESEND_FROM`, and
  `RESEND_AUDIENCE_ID`.
- The GitHub OAuth app for Keystatic, and a check that the
  callback sets OAuth state on Cloudflare Pages.
- Giscus repository and category ids, if comments should
  appear in production.
- API secrets for Dev.to, Hashnode, Bluesky, X, and
  Telegram, if those direct publishes should run in
  production. For X, set all four OAuth 1.0a User Context
  secrets (`X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN`,
  `X_ACCESS_TOKEN_SECRET`) on `abindran-blog`. For
  Telegram, set `TELEGRAM_BOT_TOKEN` and
  `TELEGRAM_CHAT_ID` on `abindran-blog`.
- The intro bio and `sameAs` links in
  `packages/profile/profile.json`.
- Naming the Tailwind major line, if [OQ-4](#oq-4) is
  rejected. Gate 4 accepted OQ-4, so this pass does not
  install Tailwind.

## Out of scope

- Editing `SDD/design/` or inventing token values.
- The visual-theme pass and installing Tailwind, unless
  [OQ-4](#oq-4) is rejected.
- A newsletter broadcast UI. Broadcasts stay in Resend.
- Reader accounts, paywalls, and multi-author roles.
- A native iOS app.
- Cross-posting without an explicit control.
- Direct APIs for Medium, LinkedIn, and Reddit.
- View counts or Giscus on series landings or chapters.
- Changing the main homepage title, h1, description, or
  Blog link href.
- Rendering a reader page on demand.
- A physical iPhone lab. The `iphone-webkit` project is the
  check.

## Open questions

Closed at Gate 4 on 2026-12-18. The owner accepted the
recommended default for all four with "Defaults, Approved
002". The alternatives stay here as the record.

### OQ-1

Where does one-tap publish write in production?

Recommended: commit the entry to `main` with the owner's
GitHub session. Do not deploy. The public site updates when
the owner starts the release workflow. Local dev writes
files to disk. Success text is `Committed.` or
`Saved locally.`

Alternative: one tap opens a pull request, and the success
text is `Pull request opened.`

### OQ-2

Is the Keystatic admin UI allowed to be on demand?

Recommended: yes. `/keystatic/` exports `prerender = false`
because `@keystatic/astro` injects it that way. Every
reader route stays static. The admin route is `noindex`
and disallowed in `robots.txt`.

Alternative: a static admin shell, only if the pinned
release can prerender that route. The API stays on demand
either way.

### OQ-3

How does a Series appear in the homepage feed?

Recommended: one Series card, with the chapter count and
the latest update date. Chapters are not feed rows.
Standalone Posts and Notes are their own rows.

Alternative: one feed row per chapter, and no Series card.

### OQ-4

Does this feature install Tailwind?

Recommended: no. Structural CSS only. The visual-theme pass
installs Tailwind after the owner names the major line.

Alternative: install Tailwind now and use only generated
theme keys.

`status` values and transitions: [workflow](../../_shared/workflow.md).
