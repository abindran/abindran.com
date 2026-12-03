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
- Lint checks, format checks, tool pins, and CI. Feature 001 owns
  those. Tests for this feature's live requirement IDs ship with
  this feature's implementation.
- A draft or unpublished state. A stored post is published only when
  the build renders its page.

## Changes

- `REQ-BLOG-001` added. WHEN the build in `REQ-HRN-019` runs and
  `SDD/project/tech-stack.md` lists an Astro version, the system
  shall use that version for that build. IF no Astro version is
  listed, THEN the system shall not invent one, and `REQ-HRN-019`
  shall not run a command that invokes Astro.
- `REQ-BLOG-002` added. WHEN the build in `REQ-HRN-019` runs, the
  system shall show Shankaranaarayanan as the only author on every
  built page.
- `REQ-BLOG-003` added. WHEN the build in `REQ-HRN-019` runs and
  `SDD/project/tech-stack.md` lists a Markdown version, the system
  shall render a stored Markdown post as a page. WHEN that build
  runs and that file lists an MDX version, the system shall render a
  stored MDX post as a page. IF the build does not run, THEN the
  system shall not render those pages. IF a version is absent, THEN
  the system shall not invent it.
- `REQ-BLOG-004` added. WHEN the build in `REQ-HRN-019` runs and
  `SDD/project/tech-stack.md` lists a Markdown version, the system
  shall provide a page that lets a reader open each stored Markdown
  post. WHEN that build runs and that file lists an MDX version, the
  system shall provide a page that lets a reader open each stored
  MDX post. IF the build does not run, THEN the system shall not
  invent a page. IF the Markdown version is absent, THEN the system
  shall not invent a page for a stored Markdown post. IF the MDX
  version is absent, THEN the system shall not invent a page for a
  stored MDX post. Which page is the home page is an open question.
- `REQ-BLOG-005` added. WHEN the build in `REQ-HRN-019` runs, the
  system shall record `abindran.com` as the site host in that build.
  WHEN that build has run and the owner has connected the host named
  in `SDD/project/tech-stack.md` and has set that host's DNS for
  `abindran.com`, the system shall serve the site at `abindran.com`.
  IF that build does not run, THEN the system shall not invent a
  build and shall not serve the site.
- `REQ-BLOG-006` added. WHILE feature 001 is not `Delivered`, IF this
  PRD's `status` or the feature status file's `status` would become
  `Approved` or `Delivered`, THEN the system shall leave both
  unchanged.

## Acceptance

### REQ-BLOG-001

- Given the `REQ-HRN-019` build is running and an Astro version is
  listed
- When that build runs
- Then it uses that Astro version

- Given no Astro version is listed
- When a build command would invoke Astro
- Then no Astro version is invented and a command that would invoke
  Astro does not run

### REQ-BLOG-002

- Given the `REQ-HRN-019` build has run
- When a reader views a built page
- Then the page shows Shankaranaarayanan and no other author

### REQ-BLOG-003

- Given the `REQ-HRN-019` build is running, a Markdown version is
  listed, and a stored Markdown post exists
- When that build runs
- Then that post has its own page

- Given no Markdown version is listed
- When a build would run
- Then no Markdown version is invented and no Markdown page is
  rendered

- Given the `REQ-HRN-019` build is running, an MDX version is listed,
  and a stored MDX post exists
- When that build runs
- Then that post has its own page

- Given no MDX version is listed
- When a build would run
- Then no MDX version is invented and no MDX page is rendered

- Given the `REQ-HRN-019` build does not run
- When pages would be rendered
- Then no Markdown page is rendered and no MDX page is rendered

### REQ-BLOG-004

- Given the `REQ-HRN-019` build has run, a Markdown version is
  listed, and a stored Markdown post exists
- When a reader uses the page that build provides for opening posts
- Then the reader can open that post

- Given the `REQ-HRN-019` build runs and no Markdown version is
  listed
- When a reader looks for a Markdown post
- Then no page for a stored Markdown post is invented

- Given the `REQ-HRN-019` build has run, an MDX version is listed,
  and a stored MDX post exists
- When a reader uses the page that build provides for opening posts
- Then the reader can open that post

- Given the `REQ-HRN-019` build runs and no MDX version is listed
- When a reader looks for an MDX post
- Then no page for a stored MDX post is invented

- Given the `REQ-HRN-019` build does not run
- When a page would be invented
- Then no page is invented

### REQ-BLOG-005

- Given the `REQ-HRN-019` build has run
- When that build is inspected
- Then it records `abindran.com` as the site host

- Given the `REQ-HRN-019` build has run and the owner has connected
  the host named in the tech stack and has set that host's DNS for
  `abindran.com`
- When a reader opens `abindran.com`
- Then the system serves the site there

- Given the `REQ-HRN-019` build does not run
- When a build would be invented
- Then no build is invented and the system does not serve the site

### REQ-BLOG-006

- Given feature 001 is not `Delivered` and this PRD and its feature
  status file are `Draft` or `Ready`
- When an approval would set either `status` to `Approved` or
  `Delivered`
- Then both stay unchanged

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
