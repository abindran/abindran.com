---
status: Approved
---

# Spec: Blog display brand (`Abindran Blog`)

This file holds the Gate 3 contract for
`004-blog-brand`. Follow [workflow](../../_shared/workflow.md).
Until Deliver, this draft lives under `SDD/prd/` so
`REQ-BRAND-001` is not active for traceability. Gate 12
moves it to `SDD/specs/004-blog-brand/`. Until Implement,
code may still show the prior hostname display brand;
[AI root](../../AI_ROOT.md) treats code as current
behavior. Proposed display strings below are the approved
direction from the PRD `Changes` section.

Shipped specs under `SDD/specs/` stay on the prior display
strings until Deliver. This Spec names the exact
replacements; Implement lands the code; Deliver applies the
001/002 string edits so SDD matches the shipped brand.

## Source PRD

[PRD 004 Blog brand](prd.md), `status: Approved`. The
owner's Gate 2 words were `Approve 004 PRD`. See
[status](status.md).

Tools come from [tech stack](../../project/tech-stack.md).
Principles come from
[constitution](../../project/constitution.md). Design values
come from [design source](../../design/README.md). Domain
terms come from [glossary](../../project/glossary.md). The
reader, feed, SEO, newsletter, and CMS contracts this change
touches come from
[002 spec](../../specs/002-blog-v1/spec.md). The harness
home-title table comes from
[001 spec](../../specs/001-harness-and-ci/spec.md). This
spec does not restate those files. Where this spec names a
display string, it replaces the prior hostname or
`Blog CMS` display brand on that surface only.

## Display brand

The blog's user-facing display brand is `Abindran Blog`.

| Surface | Exact string |
| --- | --- |
| Blog homepage `<title>`, `h1`, and `og:title` | `Abindran Blog` |
| Fallback homepage meta description | `Abindran Blog home page.` |
| RSS channel `title` | `Abindran Blog` |
| RSS channel `description` | `Abindran Blog` |
| RSS autodiscovery `title` (both homepages) | `Abindran Blog` |
| Blog homepage `WebSite` JSON-LD `name` | `Abindran Blog` |
| OG second-line badge that previously used the site host | `Abindran Blog` |
| CMS web manifest `name` | `Abindran Blog CMS` |
| CMS web manifest `short_name` | `Blog CMS` (unchanged) |
| Keystatic `ui.brand.name` | `Abindran Blog` |
| Generated `cms-icon.png` title | `Abindran Blog` |
| Generated `cms-icon.png` badge | `Blog` (unchanged) |
| Newsletter confirmation body first line | `Confirm your subscription to Abindran Blog.` |

Unchanged hostname and URL surfaces:

- Blog Astro `site` and canonical origin
  `https://blog.abindran.com`
- Main Astro `site` and title `abindran.com`, description
  `abindran.com home page.`
- RSS autodiscovery `href`
  `https://blog.abindran.com/rss.xml`
- RSS channel `link` and self link on the blog origin
- Confirmation URL
  `https://blog.abindran.com/api/newsletter/confirm/?token=<token>`
- Sitemap and robots hostname lines that already use the
  blog or main origin
- Main-site Blog nav link href and link text `Blog`
- Footer and domain cross-links that already use hostnames
- Entry-type OG badges: Post, Note, Series, Chapter
- `SDD/design/DESIGN.md` hostname wording for the two sites

## SDD alignment (at Deliver)

At Deliver, update shipped display strings so SDD does not
disagree with the delivered brand. Do not apply these file
edits before Implement ships the code.

- [001 Apps home table](../../specs/001-harness-and-ci/spec.md#apps):
  `apps/blog` title from `blog.abindran.com` to
  `Abindran Blog`; description from
  `blog.abindran.com home page.` to
  `Abindran Blog home page.` Update the OQ-5 resolution
  note to record that `004-blog-brand` set those strings.
- [002 Conventions](../../specs/002-blog-v1/spec.md):
  homepage title and h1 from `blog.abindran.com` to
  `Abindran Blog`.
- [002 Page metadata](../../specs/002-blog-v1/spec.md):
  `/` title `Abindran Blog`; fallback description
  `Abindran Blog home page.`; homepage `h1`
  `Abindran Blog`.
- [002 Wireframes](../../specs/002-blog-v1/spec.md):
  homepage header and Keystatic header show
  `Abindran Blog`.
- [002 Newsletter](../../specs/002-blog-v1/spec.md):
  confirmation body first line
  `Confirm your subscription to Abindran Blog.`
- [002 CMS](../../specs/002-blog-v1/spec.md): manifest
  `name` `Abindran Blog CMS`; `short_name` stays
  `Blog CMS`; cms-icon title `Abindran Blog`, badge
  `Blog`; Keystatic `ui.brand.name` `Abindran Blog`.
- [002 OG images](../../specs/002-blog-v1/spec.md):
  second-line site-host badge becomes display brand
  `Abindran Blog`; empty-token byte-hash pin title
  `Abindran Blog`.
- [002 SEO / RSS](../../specs/002-blog-v1/spec.md):
  channel title and description `Abindran Blog`;
  autodiscovery `title` `Abindran Blog` (href unchanged).

Canonical URLs and hostname origins in those files stay.
`SDD/design/DESIGN.md` keeps hostname wording and invents
no visual tokens.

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
  Keystatic `ui.brand.name` is `Abindran Blog`, the
  confirmation body first line is exactly
  `Confirm your subscription to Abindran Blog.`, and
  confirmation links still use
  `https://blog.abindran.com/api/newsletter/confirm/`

## Traceability matrix

Tests ship with the implementation that makes the
requirement active. Follow
[traceability](../../_shared/traceability.md).

| REQ | Vitest | Playwright |
| --- | --- | --- |
| `REQ-BRAND-001` | `tests/blog/brand.test.ts` | `automation/blog/home.spec.ts`, `automation/blog/identity.spec.ts`, `automation/blog/newsletter.spec.ts` |

Until Current phase is Implement or later, these IDs are
not active for the traceability checker.

## Owner-only

The agent lists these and does not work around them.

- Approving this spec at Gate 4. Done on 2026-12-20:
  `Approve 004 spec, merge PR #19 once CI passes, and
  start Gate 5 plan`.
- Owner review and squash-merge of the pull request.
- Production deploy via the release workflow only.

## Out of scope

- Main site brand string changes beyond the shared RSS
  autodiscovery `title` that names the blog feed.
- Renaming repository paths, package names, or Cloudflare
  project names.
- Visual redesign, new tokens, or layout changes.
- Changing Post / Note / Series / Chapter content badges
  on feed cards or OG images.
- Deploy or merge by the agent.
- Application code in this Gate 3 Spec pull request.
- Editing Delivered `001` / `002` shipped specs before
  Deliver of this feature.

## Open questions

None. Defaults locked by the approved PRD:

1. **OG badge.** Site-host badge text becomes
   `Abindran Blog`. Entry-type OG badges stay as shipped.
2. **Keystatic brand.** `ui.brand.name` is `Abindran Blog`.
   Manifest `short_name` stays `Blog CMS`. CMS icon title is
   `Abindran Blog`; icon badge stays `Blog`.
3. **Newsletter body.** Exact first line is
   `Confirm your subscription to Abindran Blog.`
4. **RSS channel description.** `Abindran Blog`, matching
   channel title.
5. **001 placeholder table.** At Deliver, blog home title
   and description use the new display strings.

`status` values and transitions: [workflow](../../_shared/workflow.md).
