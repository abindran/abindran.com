---
status: Draft
supersedes: []
---

# PRD: Personal blog

## Problem

`abindran.com` is registered at Namecheap and does not publish
anything. Shankaranaarayanan needs a simple static blog he can edit
in this repository.

## Users

- The author, Shankaranaarayanan (GitHub `abindran`), a web developer
  who works with React, Ember, and Java.
- A reader who opens the site.

## Goals

- One static Astro blog, using the version pinned in
  [the tech stack](../../project/tech-stack.md).
- Posts live in the repository as Markdown or MDX.
- Serving a page does not wait on a server to render it.
- The published site is served at `abindran.com`.

## Non-goals

- A second author, accounts, or a database.
- Search, pagination, and post series.
- The test runner, linters, tool pins, and CI. Feature 001 owns
  those. Tests for this feature's live requirement IDs ship with
  this feature's implementation.
- Unpublished posts. Every stored post is published.
- Approving or implementing this PRD before feature 001 is
  `Delivered`. This PRD's `status` MUST stay `Draft` or `Ready`
  until feature 001 is `Delivered`.

## Changes

- `REQ-BLOG-001` added. WHEN `SDD/project/tech-stack.md` pins an
  Astro version, the system shall build a static site with that
  version. IF that file pins no Astro version, THEN the system shall
  not invent one and shall not build the site.
- `REQ-BLOG-002` added. The system shall show Shankaranaarayanan as
  the only author on every built page.
- `REQ-BLOG-003` added. The system shall render a stored Markdown
  post as a page. The system shall render a stored MDX post as a
  page.
- `REQ-BLOG-004` added. The system shall let a reader open each
  stored post from the site.
- `REQ-BLOG-005` added. WHEN the site is published, the system shall
  serve it at `abindran.com`.

## Acceptance

### REQ-BLOG-001

- Given an Astro version pinned in the tech stack
- When the site is built
- Then the build uses that version and the output is static files

- Given no Astro version pinned in the tech stack
- When a build would run
- Then no version is invented and the site is not built

### REQ-BLOG-002

- Given a built page
- When a reader views that page
- Then the page shows Shankaranaarayanan and no other author

### REQ-BLOG-003

- Given a stored Markdown post
- When the site is built
- Then that post has its own page

- Given a stored MDX post
- When the site is built
- Then that post has its own page

### REQ-BLOG-004

- Given a stored post
- When a reader uses the site
- Then the reader can open that post

### REQ-BLOG-005

- Given the site is published
- When a reader opens `abindran.com`
- Then the site is served there

## Owner-only

Host connection, Namecheap DNS, secrets, and repository merge
settings are listed in `SDD/prd/001-harness/prd.md`. The agent MUST
NOT do them for this feature either.

## Open questions

A proposed default is not a decision.

1. Host: Cloudflare Pages, Vercel, Netlify, or GitHub Pages? Proposed default: Cloudflare Pages, static files, the host deploys `main`, and CI does not deploy. The owner then sets the Namecheap DNS records that host documents.
2. About page, portfolio page, both, or neither? Proposed default: a short About page, no portfolio.
3. Comments on posts? Proposed default: none.
4. Analytics? Proposed default: none.
5. Design direction? Proposed default: a minimal reading layout and system fonts.
6. Dark mode? Proposed default: follow the visitor's system setting, with a control to override.
7. Tags, with one page per tag? Proposed default: yes.
8. RSS feed of posts? Proposed default: yes.
9. XML sitemap? Proposed default: yes.
10. SEO meta (title, description, canonical URL, Open Graph)? Proposed default: yes.
11. Is the home page the post list? Proposed default: yes.
12. Syntax highlighting for fenced code? Proposed default: yes.
13. Site language? Proposed default: English.

Status, shipped specs, and append-only PRDs: [workflow](../../_shared/workflow.md).
