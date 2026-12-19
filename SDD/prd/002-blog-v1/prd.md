---
status: Delivered
supersedes: []
---

# PRD: Blog v1 (`blog.abindran.com`)

## Problem

`001-harness-and-ci` established the monorepo, design-token
guards, test runners, SEO gate, and CI workflows, but
`apps/blog` is still a placeholder. The owner has no
publishing workflow, no unified feed for technical posts,
learning-in-public notes, and multi-part series, no iPhone
authoring experience, no privacy-first analytics or
newsletter, and no cross-posting surface that preserves
canonical ownership on `blog.abindran.com`.

## Users

- **The owner (author)**, who writes, saves drafts, previews
  across platforms, and publishes technical Posts, Notes, and
  Series from both a laptop/desktop and an iPhone (mobile
  Safari / PWA).
- **Readers**, who browse the unified feed, read long-form
  technical posts, follow multi-part series, search and filter
  by tag, run interactive code examples, leave comments, and
  subscribe to the newsletter on desktop or mobile.
- **Search engines and syndication platforms**, which index
  pre-rendered semantic HTML, structured data, feeds, and
  strict canonical URLs pointing back to `blog.abindran.com`.

## Goals

Deliver the v1 blog at `blog.abindran.com` and light
coordination with `abindran.com`. Tools and platform choices
live in [tech stack](../../project/tech-stack.md). Principles
live in [constitution](../../project/constitution.md). Domain
terms live in [glossary](../../project/glossary.md). Do not
restate those files.

- Unified chronological homepage feed for Posts, Notes, and
  Series with badges, intro bio, series navigation, and main
  site coordination: `REQ-BLOG-001` through `REQ-BLOG-004`.
- Technical reading experience (Expressive Code, KaTeX,
  Mermaid, tags, Pagefind search, dark/light toggle, Giscus
  comments, lazy-loaded Sandpack and Godbolt sandboxes):
  `REQ-READ-001` through `REQ-READ-008`.
- Non-negotiable SEO, build-time OG images, structured data,
  feeds, and extended CI SEO gate: `REQ-SEO-001` through
  `REQ-SEO-003`.
- Privacy-first first-party analytics and live view counts via
  Cloudflare D1: `REQ-ANA-001`, `REQ-ANA-002`.
- Newsletter signup backed by Resend: `REQ-NWS-001`.
- Keystatic CMS authoring on both laptop/desktop and iPhone
  mobile Safari (PWA-friendly, touch-friendly, persistent
  drafts, image upload, one-tap publish): `REQ-CMS-001`
  through `REQ-CMS-003`.
- Cross-posting and companion social distribution with
  per-platform previews and strict `canonical_url`:
  `REQ-XPOST-001` through `REQ-XPOST-003`.
- Strict design-token discipline with zero invented visual
  tokens: `REQ-DES-001`.

## Non-goals

- Inventing visual token values (colors, fonts, spacing,
  radii, breakpoints, z-index). Those stay owner-supplied in
  `SDD/design/tokens/tokens.json` and `SDD/design/DESIGN.md`.
- Third-party cookie-based analytics or ad/tracking pixels.
- Multi-author editorial roles, user accounts, or paywalls.
- Silent auto-posting to external platforms without an
  explicit author trigger.
- Full redesign of `abindran.com` (`apps/main`) beyond light
  SEO/identity and RSS discovery coordination.

## Owner-only

The agent MUST list these and MUST NEVER work around them.

- Approving this PRD (Gate 2), the Gate 3 spec, and the Gate 5
  plan, and squash-merging pull requests.
- Supplying visual token values in
  `SDD/design/tokens/tokens.json` and `SDD/design/DESIGN.md`
  and approving the visual design direction.
- Creating and connecting the Cloudflare D1 database binding
  for `abindran-blog`.
- Configuring the Resend verified sending domain, audience,
  and API secret in Cloudflare Pages.
- Enabling GitHub Discussions and providing the Giscus
  repository and category IDs.
- Supplying API credentials/tokens for any external
  cross-posting or social platforms enabled for direct API
  publishing.
- Supplying the owner's intro bio copy and author profile
  links for `Person` JSON-LD.

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).

### REQ-BLOG-001

The system shall render a unified chronological homepage feed
on `blog.abindran.com` that displays published Posts, Notes,
and Series entries in reverse-chronological order, each
labeled with a clear Post, Note, or Series badge, beneath a
short intro bio at the top of the page.

- Given published Posts, Notes, and Series entries exist
- When a reader visits `https://blog.abindran.com/`
- Then the page shows the intro bio above a single
  reverse-chronological feed where every item displays its
  Post, Note, or Series badge, title, date, and summary

### REQ-BLOG-002

The system shall render dedicated pre-rendered pages for every
published Post, Note, and Series chapter displaying its
content, type badge, publication date, optional updated date,
estimated reading time, and linked tags.

- Given a published Post, Note, or Series chapter
- When a reader opens its canonical URL
- Then the page renders the full semantic HTML body along with
  its badge, dates, reading time, and clickable tag links

### REQ-BLOG-003

The system shall support Series collections with a series
index page, a per-series landing page listing all chapters in
explicit part order, and previous/next chapter navigation on
every chapter page within the series.

- Given a published Series with three ordered chapters
- When a reader opens the series index, selects the series,
  and navigates to chapter 2
- Then the series landing page lists chapters 1, 2, and 3 in
  order, and chapter 2 displays working links to chapter 1
  (previous), chapter 3 (next), and the series overview

### REQ-BLOG-004

The system shall maintain consistent `Person` and `WebSite`
JSON-LD identity metadata across `abindran.com` (`apps/main`)
and `blog.abindran.com` (`apps/blog`), and shall expose an
RSS autodiscovery `<link rel="alternate"
type="application/rss+xml">` pointing to
`https://blog.abindran.com/rss.xml` on both sites.

- Given both `apps/main` and `apps/blog` are built
- When an HTML parser inspects the homepages of
  `abindran.com` and `blog.abindran.com`
- Then both pages contain matching `Person` identity
  structured data and an RSS autodiscovery link targeting
  `https://blog.abindran.com/rss.xml`

### REQ-READ-001

WHEN a Post, Note, or Series chapter contains a fenced code
block, the system shall render it with syntax highlighting via
Expressive Code, supporting optional filenames/titles, line
highlighting, and a working copy-to-clipboard button.

- Given an entry containing a fenced TypeScript code block
- When a reader views the entry and activates the copy button
- Then the code is syntax-highlighted and the raw code text is
  copied to the clipboard with visible confirmation feedback

### REQ-READ-002

WHEN an entry contains inline or display LaTeX math
expressions, the system shall render them at build time with
KaTeX without client-side layout shift and with accessible
math semantics.

- Given an entry containing both inline math and a display
  equation
- When the entry page is built and rendered
- Then KaTeX markup is present in the pre-rendered HTML and
  renders legibly on desktop and iPhone viewports

### REQ-READ-003

WHEN an entry contains a Mermaid diagram block, the system
shall render the diagram visually inside the entry. IF a
Mermaid diagram fails to parse or render, THEN the system
shall display a readable fallback without breaking the page.

- Given an entry containing a valid Mermaid flowchart block
- When a reader views the entry
- Then the flowchart renders as an accessible SVG diagram
  fitting within desktop and iPhone viewports without
  horizontal page overflow

### REQ-READ-004

The system shall provide a tag index page listing all tags
used by published entries and a per-tag page for each tag
listing its matching entries in reverse-chronological order.

- Given published entries tagged with `linux` and `systems`
- When a reader visits the tag index and selects `linux`
- Then the tag index lists `linux` with its entry count, and
  the `linux` tag page displays only entries carrying that tag
  in reverse-chronological order

### REQ-READ-005

The system shall provide static client-side full-text search
via Pagefind indexing all published Posts, Notes, and Series
entries, returning matching titles, badges, and excerpts, and
showing a clear empty state when no entries match.

- Given a built blog with published entries
- When a reader enters a query matching an entry's title or
  body into the search interface
- Then matching entries appear with links to their canonical
  URLs, and a non-matching query displays a clear no-results
  message

### REQ-READ-006

The system shall provide a dark and light mode toggle that
defaults to the reader's system `prefers-color-scheme`,
persists an explicit toggle choice across page reloads, and
applies theme changes exclusively through generated design
tokens without hard-coded color values.

- Given a reader whose system preference is dark mode
- When the reader loads the blog, toggles to light mode, and
  reloads the page
- Then the initial load respects dark mode, the toggle switches
  to light mode, and light mode remains active after reload

### REQ-READ-007

WHILE Giscus configuration is present, the system shall render
Giscus comments backed by GitHub Discussions on published Post
and Note pages and synchronize the Giscus theme with the
active dark/light mode. IF Giscus configuration is absent,
THEN the system shall omit the comment widget cleanly without
runtime errors.

- Given a published Post page with Giscus configured
- When a reader scrolls to the comments section and toggles
  dark/light mode
- Then the Giscus widget loads for that entry and updates its
  theme to match the active mode

### REQ-READ-008

WHEN an entry includes an interactive sandbox embed — Sandpack
for JavaScript, TypeScript, React, HTML, or CSS, or Godbolt
for C, C++, Rust, or Linux — the system shall lazy-load the
embed only upon viewport intersection or explicit user
activation so initial page load and Core Web Vitals are not
degraded.

- Given a Post containing a Sandpack embed and a Godbolt embed
- When the page initially loads above the fold
- Then neither sandbox downloads its runtime payload until the
  reader scrolls to or activates the embed, after which the
  interactive sandbox loads and remains usable

### REQ-SEO-001

The system shall pre-render semantic HTML for every public
blog route with a single trailing-slash canonical URL
consistent with `001-harness-and-ci`, unique `<title>` and
meta description, complete OpenGraph and Twitter Card tags,
and a build-time generated OpenGraph image for each entry and
index page.

- Given a built `apps/blog` output
- When an SEO checker inspects any homepage, Post, Note,
  Series, or Tag route
- Then the HTML contains a valid trailing-slash canonical URL,
  non-empty title and description, OpenGraph/Twitter metadata,
  and a resolvable build-time generated OG image

### REQ-SEO-002

The system shall emit valid JSON-LD structured data
(`BlogPosting`/`Article`, `BreadcrumbList`, `Person`, and
`WebSite`) on the corresponding blog routes and shall generate
`/sitemap.xml`, `/robots.txt`, and `/rss.xml` with canonical
`https://blog.abindran.com` URLs.

- Given a built `apps/blog` output with published entries
- When a validator inspects the HTML, `/sitemap.xml`,
  `/robots.txt`, and `/rss.xml`
- Then all JSON-LD blocks parse cleanly with required schema
  fields, `/sitemap.xml` lists every indexable route,
  `/robots.txt` references the sitemap, and `/rss.xml` is valid
  RSS 2.0 with canonical entry links

### REQ-SEO-003

WHEN CI or `pnpm seo:check` runs, the system shall validate
all public `apps/blog` and `apps/main` routes against the
project's SEO rules (canonical URLs, meta/OG/Twitter tags, OG
image presence, JSON-LD validity, sitemap/RSS parity, and
Core Web Vitals / static asset budgets). IF any route violates
an SEO rule, THEN CI shall fail.

- Given a blog entry missing a meta description or carrying a
  non-canonical URL
- When `pnpm seo:check` runs
- Then the check exits non-zero and reports the failing route
  and violated rule

### REQ-ANA-001

WHEN a reader views a published Post or Note, the system shall
record a cookie-free, first-party pageview in Cloudflare D1
via a Cloudflare Pages Function, applying rate limiting and
basic bot filtering and storing no cookies, IP addresses, or
personally identifiable information.

- Given a non-bot visitor loads a published Post
- When the analytics endpoint receives the view event
- Then the entry's view count increments by one in D1, no
  cookies are set, and repeated rapid bursts from the same
  client are rate-limited

### REQ-ANA-002

The system shall display the live view count on published
Posts and Notes. IF the analytics endpoint or Cloudflare D1 is
offline, unconfigured, or unreachable (including in static
preview), THEN the system shall degrade gracefully without
console errors or layout breakage.

- Given a Post page loaded while the analytics endpoint is
  unavailable
- When the page renders
- Then the Post remains fully readable with no uncaught errors
  and either hides the count or displays a clean fallback

### REQ-NWS-001

The system shall provide a newsletter signup form backed by
Resend via a Cloudflare Pages Function with abuse protection
(honeypot field and rate limiting), confirmation handling, and
privacy-respecting feedback messages. IF a submission fails
validation, trips the honeypot, or hits a rate limit, THEN the
system shall reject it gracefully without leaking whether an
email address is already subscribed.

- Given a reader submits a valid email address in the
  newsletter form
- When the newsletter endpoint processes the request
- Then the signup is accepted via Resend with confirmation
  feedback, while invalid emails, honeypot submissions, and
  excessive retries are rejected without exposing subscriber
  existence

### REQ-CMS-001

The system shall provide a Keystatic CMS authoring surface
that allows the owner to create, edit, upload images for,
preview, and publish Posts, Notes, and Series entries from
both laptop/desktop browsers and iPhone mobile Safari, with a
responsive, touch-friendly, PWA/home-screen-friendly layout.

- Given the owner opens the CMS on desktop Chromium or on
  iPhone WebKit (mobile Safari viewport)
- When the owner creates a new Post or Note, uploads an image,
  and previews the entry
- Then every authoring control can be operated by touch, the
  layout has no horizontal overflow, and the entry previews
  accurately

### REQ-CMS-002

WHILE the owner is editing an unpublished Post, Note, or
Series draft in the CMS, the system shall persist draft
changes locally and/or remotely so the draft survives a full
page reload or mobile Safari tab reload on iPhone until the
owner publishes or explicitly discards it.

- Given the owner types draft content into a new Note in
  mobile Safari on an iPhone viewport
- When the browser reloads the tab before publishing
- Then the unsaved draft content is restored intact

### REQ-CMS-003

WHEN the owner activates the publish action in the CMS on an
iPhone or on a laptop/desktop, the system shall execute
one-tap publish for the current entry without requiring a
second confirmation dialog, and shall surface clear publish
status or error feedback.

- Given a valid draft entry open in the CMS on iPhone WebKit
  or desktop Chromium
- When the owner taps or clicks Publish once
- Then the publish action runs immediately with no secondary
  confirmation modal and reports success or a clear recovery
  error

### REQ-XPOST-001

WHILE authoring or reviewing an entry in the CMS before
publishing, the system shall display per-platform previews for
Dev.to, Hashnode, Medium, X, LinkedIn, Bluesky, and Reddit,
showing each platform's rendered snippet or card, character
count against platform limits, and the `canonical_url`
pointing to `blog.abindran.com`.

- Given an entry with title, summary, tags, and companion
  social text open in the CMS
- When the owner opens the per-platform preview panel on
  desktop or iPhone
- Then each target platform shows its formatted preview,
  character count/limit indicator, and `blog.abindran.com`
  `canonical_url`

### REQ-XPOST-002

WHEN the owner explicitly triggers cross-posting for a
published entry to Dev.to, Hashnode, or Medium, the system
shall cross-post the full article with `canonical_url` set to
the entry's `blog.abindran.com` URL. The system shall NEVER
auto-cross-post without an explicit author trigger. IF a
platform lacks a configured or stable write API, THEN the
system shall provide a copy-ready formatted payload preserving
the `canonical_url`.

- Given a published Post on `blog.abindran.com`
- When the owner explicitly triggers cross-posting to Dev.to
- Then the cross-post payload includes the full article and
  `canonical_url` set to the `blog.abindran.com` URL, and no
  other platform is posted to unless explicitly triggered

### REQ-XPOST-003

WHEN the owner explicitly triggers publishing a companion
social post to X, LinkedIn, Bluesky, or Reddit, the system
shall publish or export the platform-specific companion post
linking back to the `blog.abindran.com` canonical URL and
shall report per-platform success or failure independently. IF
a platform's API is unavailable or unconfigured, THEN the
system shall provide a copy-ready fallback without failing
other platforms.

- Given a published entry with companion posts drafted for X
  and Bluesky
- When the owner triggers X and Bluesky distribution and one
  platform API fails or is unconfigured
- Then the configured healthy platform succeeds independently
  and the other surfaces an actionable error plus copy-ready
  text

### REQ-DES-001

The system shall reference only generated CSS custom
properties and Tailwind theme keys from
`SDD/design/tokens/tokens.json` across all `apps/blog` and
CMS styles, introducing zero invented or hard-coded visual
token values. Visual token population and visual design
refinement (using `SDD/design/DESIGN.md`, the single
generation skill, one refinement pass, and Playwright
screenshot review across desktop and iPhone WebKit) shall
proceed only after the owner supplies visual tokens or
approves the design direction.

- Given `SDD/design/tokens/tokens.json` holds empty token
  objects or owner-supplied token values
- When Stylelint, `pnpm lint:design-values`, `pnpm design:lint`,
  and `pnpm design:drift` run on `002-blog-v1`
- Then all design checks pass with zero hard-coded or
  agent-invented visual values

## Out of scope

- Visual token selection and final brand styling (waits on
  owner-supplied values in `SDD/design/tokens/tokens.json` and
  `SDD/design/DESIGN.md`).
- Full content and portfolio build-out of `abindran.com`
  (`apps/main`) beyond the Blog link, shared `Person`/`WebSite`
  JSON-LD identity, and RSS autodiscovery.
- Email campaign authoring/broadcasting UI inside the CMS
  (newsletter broadcasts are managed in Resend; `002-blog-v1`
  covers the signup and confirmation flow).
- Multi-user authentication, reader accounts, or paid
  subscriptions.
- Native iOS app wrapper (mobile Safari + PWA-friendly web
  CMS is the target).

## Open questions

Resolved at Gate 2 on 2026-12-18. The owner's words were
"Defaults, Approved 002 PRD". All five recommended defaults
below are accepted. The [spec](spec.md) is written to these
decisions.

1. **Delivery slicing**: Should `002-blog-v1` ship all 8
   scope areas in one vertical spec/PR wave, or split into
   Phase A (feed, series, reading features, SEO, D1 analytics,
   Resend newsletter, desktop + iPhone Keystatic CMS) and
   Phase B (Sandpack/Godbolt embeds + cross-posting/social
   distribution with per-platform previews)?
   - **Recommended default:** Split into Phase A and Phase B
     under this PRD so the core blog and iPhone CMS ship and
     verify quickly before adding external platform
     integrations.
   - Resolved 2026-12-18 by the owner at Gate 2: "Defaults,
     Approved 002 PRD". Phase A, then Phase B, under this
     PRD.
2. **Newsletter confirmation flow**: Should Resend signup use
   double opt-in (confirmation email link before subscribing)
   or single opt-in (immediate subscribe + welcome email)?
   - **Recommended default:** Double opt-in to protect domain
     reputation and block spoofed signups.
   - Resolved 2026-12-18 by the owner at Gate 2: "Defaults,
     Approved 002 PRD". Double opt-in.
3. **Cross-posting APIs vs copy-ready fallback**: Should v1
   wire direct API publishing only for platforms with stable
   write APIs (Dev.to, Hashnode, Bluesky, X) and use a
   copy-ready preview + one-tap copy fallback for restricted
   APIs (Medium, LinkedIn, Reddit), or require direct API
   publishing for all seven?
   - **Recommended default:** Direct API publish for Dev.to,
     Hashnode, Bluesky, and X (when secrets are configured),
     with copy-ready fallback for Medium, LinkedIn, and
     Reddit.
   - Resolved 2026-12-18 by the owner at Gate 2: "Defaults,
     Approved 002 PRD". Direct API for Dev.to, Hashnode,
     Bluesky, and X when secrets are configured. Copy-ready
     fallback for Medium, LinkedIn, and Reddit.
4. **Visual tokens timing**: Will you supply visual tokens in
   `SDD/design/tokens/tokens.json` and `SDD/design/DESIGN.md`
   before Gate 3 Spec, or should `002-blog-v1` build
   structurally token-clean first and follow with a dedicated
   visual-theme pass once you supply tokens?
   - **Recommended default:** Build `002-blog-v1` structurally
     token-clean first, then run a dedicated visual-theme pass
     (using `DESIGN.md` + generation skill + refinement pass +
     Playwright screenshot loop) once tokens are supplied.
   - Resolved 2026-12-18 by the owner at Gate 2: "Defaults,
     Approved 002 PRD". Build structurally token-clean
     first. `SDD/design/tokens/tokens.json` stays
     owner-supplied. The visual-theme pass waits for those
     tokens.
5. **External service bindings & secrets**: Should local dev
   and CI run with graceful mocks/fallbacks for Cloudflare D1,
   Resend, Giscus, and cross-posting APIs so implementation is
   not blocked while live secrets are configured later?
   - **Recommended default:** Yes — implement graceful
     fallbacks/mocks for local dev and CI, and connect live
     Cloudflare D1, Resend, Giscus, and platform secrets when
     ready for production deploy.
   - Resolved 2026-12-18 by the owner at Gate 2: "Defaults,
     Approved 002 PRD". Dev and CI use mocks and fallbacks.
     Live secrets are connected before the production
     deploy.

## Changes

- `REQ-BLOG-001` added. Unified chronological homepage feed
  for Posts, Notes, and Series with badges and top intro bio.
- `REQ-BLOG-002` added. Pre-rendered Post, Note, and Series
  chapter detail pages with metadata and tags.
- `REQ-BLOG-003` added. Series collections with series index,
  ordered chapter listing, and prev/next navigation.
- `REQ-BLOG-004` added. Consistent `Person`/`WebSite` JSON-LD
  and RSS autodiscovery across `abindran.com` and
  `blog.abindran.com`.
- `REQ-READ-001` added. Expressive Code syntax-highlighted
  code blocks with copy button.
- `REQ-READ-002` added. Build-time KaTeX inline and display
  math rendering.
- `REQ-READ-003` added. Mermaid diagram rendering with
  readable fallback.
- `REQ-READ-004` added. Tag index and per-tag listing pages.
- `REQ-READ-005` added. Static client-side search via
  Pagefind.
- `REQ-READ-006` added. System-aware persisted dark/light
  toggle using generated design tokens only.
- `REQ-READ-007` added. Giscus comments synced with theme and
  gracefully omitted when unconfigured.
- `REQ-READ-008` added. Lazy-loaded Sandpack and Godbolt
  interactive code sandboxes.
- `REQ-SEO-001` added. Pre-rendered semantic HTML, trailing-
  slash canonical URLs, meta/OG/Twitter tags, and build-time
  OG images.
- `REQ-SEO-002` added. JSON-LD structured data,
  `/sitemap.xml`, `/robots.txt`, and `/rss.xml`.
- `REQ-SEO-003` added. Extended CI SEO gate and Core Web
  Vitals / asset budgets.
- `REQ-ANA-001` added. Cookie-free first-party Cloudflare D1
  pageview counting with rate limiting and bot filtering.
- `REQ-ANA-002` added. Live view counts with graceful
  offline/static fallback.
- `REQ-NWS-001` added. Resend newsletter signup with
  confirmation flow, abuse protection, and privacy-respecting
  errors.
- `REQ-CMS-001` added. Keystatic CMS authoring on laptop/
  desktop and iPhone mobile Safari (responsive, touch-friendly,
  PWA-friendly, image upload).
- `REQ-CMS-002` added. Draft persistence across reloads on
  desktop and iPhone mobile Safari.
- `REQ-CMS-003` added. One-tap publish on iPhone and desktop
  without a secondary confirmation dialog.
- `REQ-XPOST-001` added. Per-platform previews inside the CMS
  for Dev.to, Hashnode, Medium, X, LinkedIn, Bluesky, and
  Reddit.
- `REQ-XPOST-002` added. Explicit author-triggered article
  cross-posting with strict `canonical_url` and copy-ready
  fallback.
- `REQ-XPOST-003` added. Explicit author-triggered companion
  social publishing with independent status and copy-ready
  fallback.
- `REQ-DES-001` added. Design-token discipline with zero
  invented visual tokens and deferred visual refinement until
  owner supplies tokens.

Changes from the owner's Gate 2 approval on 2026-12-18:

- PRD approved. `status` is `Approved`. The owner's words
  were "Defaults, Approved 002 PRD". The approval is quoted
  in [status](status.md).
- All five open questions are resolved to their recommended
  defaults: Phase A then Phase B, double opt-in, direct API
  publish for Dev.to, Hashnode, Bluesky, and X with
  copy-ready fallback for Medium, LinkedIn, and Reddit,
  structurally token-clean before the visual-theme pass, and
  mocks for D1, Resend, Giscus, and cross-posting in dev and
  CI.
- The Gate 3 spec is [spec](spec.md). It is `Draft` until the
  owner approves it at Gate 4.

Status, shipped specs, and append-only PRDs:
[workflow](../../_shared/workflow.md).
