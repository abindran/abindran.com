---
status: Delivered
supersedes: []
---

# PRD: Blog display brand (`Abindran Blog`)

## Problem

Shipped blog identity still uses the hostname string
`blog.abindran.com` as the reader-facing site brand on the
blog homepage title and `h1`, the fallback homepage meta
description, RSS channel title and description, RSS
autodiscovery link title, blog `WebSite` JSON-LD `name`, OG
image site-host badge text (homepage document title, and
therefore `og:title`, also uses that hostname brand), CMS
PWA manifest `name`, and the newsletter confirmation body
line `Confirm your subscription to blog.abindran.com.`
Keystatic `ui.brand.name` is currently `Blog CMS` (not the
hostname) and should align to the same human brand.
Readers and feed clients should see a human brand name
instead of the hostname, while canonical URLs and hostname
references stay on `https://blog.abindran.com`.

## Users

- **Readers**, who see the site brand in the browser tab,
  header, feeds, and social previews.
- **Subscribers**, who receive newsletter confirmation copy.
- **Authors**, who open the Keystatic / CMS PWA label.
- **Search engines and feed clients**, which read `WebSite`
  name, RSS channel title, and autodiscovery link title.

## Goals

Replace the user-facing blog brand string
`blog.abindran.com` with `Abindran Blog` on the display
surfaces listed in `REQ-BRAND-001`, keep hostname and URL
surfaces unchanged, and keep `SDD/` specs and code in sync.

- Display brand `Abindran Blog`: `REQ-BRAND-001`.

## Non-goals

- Changing the canonical blog origin
  `https://blog.abindran.com`, Astro `site` for `apps/blog`,
  sitemap, robots, or any path URL.
- Changing the main site origin `https://abindran.com`,
  title `abindran.com`, description
  `abindran.com home page.`, or Astro `site` for
  `apps/main`.
- Changing the main-site Blog nav link href or link text
  `Blog`.
- Changing footer cross-link targets to `abindran.com` or
  other domain/URL strings.
- Changing Post / Note / Series content badges on feed
  cards.
- Visual redesign, new tokens, or layout changes.
- Merging or deploying this change.

## Owner-only

The agent MUST list these and MUST NEVER work around them.

- Owner review and merge of the pull request.
- Production deploy via the release workflow only.

## Changes

- `REQ-BRAND-001` added. The blog's user-facing display
  brand becomes `Abindran Blog` on these surfaces:
  - blog homepage `<title>` and `h1`
  - fallback homepage meta description
    `Abindran Blog home page.` (bio still wins when
    non-empty and unique, per shipped 002)
  - RSS channel `title` and `description`
  - RSS autodiscovery `title` on both homepages (href stays
    `https://blog.abindran.com/rss.xml`)
  - blog homepage `WebSite` JSON-LD `name` (url stays the
    blog origin)
  - OG image second-line badge text that currently uses the
    site host, and the homepage OG title string that
    currently uses the hostname brand
  - CMS web manifest `name` → `Abindran Blog CMS`
    (`short_name` stays `Blog CMS`)
  - Keystatic `ui.brand.name` from `Blog CMS` →
    `Abindran Blog`
  - generated `cms-icon.png` title from `Blog CMS` →
    `Abindran Blog` (badge stays `Blog`)
  - newsletter confirmation body from
    `Confirm your subscription to blog.abindran.com.` to
    `Confirm your subscription to Abindran Blog.`

  Canonical URLs, Astro `site` origins, sitemap/robots
  hostnames, and footer/domain cross-links stay on their
  shipped hostname/URL values. Shipped specs
  `002-blog-v1` update the live display strings. Spec
  `001-harness-and-ci` updates its placeholder home title
  table for `apps/blog` so SDD does not disagree with the
  delivered brand. `SDD/design/DESIGN.md` keeps hostname
  wording for the two sites and does not invent visual
  tokens.

Status, shipped specs, and append-only PRDs:
[workflow](../../_shared/workflow.md).

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).

### REQ-BRAND-001

The system shall present the blog's user-facing display
brand as `Abindran Blog` on reader, feed, social,
newsletter, and CMS brand surfaces, while keeping
canonical hostnames and URLs on their shipped origins.

- Given the built blog homepage
- When a reader inspects the document title, the header
  `h1`, the blog `WebSite` JSON-LD `name`, and the
  fallback meta description when the profile bio is empty
  or not unique
- Then the title, `h1`, and `WebSite` `name` are
  `Abindran Blog`, the fallback description is
  `Abindran Blog home page.`, and the blog canonical /
  Astro `site` origin remains `https://blog.abindran.com`

- Given both site homepages and the blog `/rss.xml`
- When a feed client reads the RSS autodiscovery `title`
  and the RSS channel `title` and `description`
- Then those display strings are `Abindran Blog`, the
  autodiscovery href remains
  `https://blog.abindran.com/rss.xml`, and the main site
  origin and title remain `https://abindran.com` /
  `abindran.com`

- Given generated blog OG images, the CMS icon, the CMS
  web manifest, Keystatic UI brand, and a newsletter
  confirmation message
- When those surfaces are inspected
- Then OG badge text that previously used the site host is
  `Abindran Blog`, the homepage document title and
  `og:title` are `Abindran Blog`, the CMS icon title is
  `Abindran Blog` with badge `Blog`, the manifest `name`
  is `Abindran Blog CMS` with `short_name` `Blog CMS`,
  Keystatic `ui.brand.name` is `Abindran Blog` (was
  `Blog CMS`), the confirmation body is exactly
  `Confirm your subscription to Abindran Blog.`, and
  confirmation links still use
  `https://blog.abindran.com/api/newsletter/confirm/`

## Out of scope

- Main site brand string changes beyond the shared RSS
  autodiscovery `title` that names the blog feed.
- Renaming repository paths, package names, or Cloudflare
  project names.
- Deploy or merge by the agent.

## Open questions

None. Defaults locked by this PRD:

1. **OG badge.** Site-host badge text becomes
   `Abindran Blog`. Entry-type OG badges (Post / Note /
   Series / Chapter) stay as shipped.
2. **Keystatic brand.** `ui.brand.name` changes from
   `Blog CMS` to `Abindran Blog`. Manifest `short_name`
   stays `Blog CMS`. CMS icon title becomes
   `Abindran Blog`; icon badge stays `Blog`.
3. **Newsletter body.** Exact line becomes
   `Confirm your subscription to Abindran Blog.`
4. **RSS channel description.** Becomes
   `Abindran Blog`, matching channel title.
5. **001 placeholder table.** Updated to the new blog
   display strings so shipped SDD stays aligned.
