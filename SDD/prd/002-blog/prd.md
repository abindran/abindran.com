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

- One static Astro blog. The Astro version is the App line in
  [the tech stack](../../project/tech-stack.md), pinned at the spec
  gate.
- Posts are Markdown or MDX files in the repository.
- The published site is served at the domain `abindran.com`.

## Non-goals

- A second author, accounts, or a database.
- Search, pagination, and post series.
- Lint, tool pins, and CI. Feature 001 owns those. Tests for this
  feature's live requirement IDs ship with this feature's
  implementation.
- A draft flag. Every post file in the repository is published.

## Changes

- `REQ-BLOG-001` added. The system shall build static files with the
  Astro version in the App section of `SDD/project/tech-stack.md`.
  That version is pinned at the spec gate. The build command is
  `REQ-HRN-019`.
- `REQ-BLOG-002` added. The system shall show Shankaranaarayanan as
  the only author on every built page.
- `REQ-BLOG-003` added. A post is a Markdown or MDX file in the
  repository. The system shall render every Markdown post as a page
  and every MDX post as a page. Those versions are pinned at the
  spec gate.
- `REQ-BLOG-004` added. The system shall provide a page that lets a
  reader open every stored post.
- `REQ-BLOG-005` added. The system shall record the domain
  `abindran.com` in the build. WHEN the owner has connected the host
  and set that host's DNS for the domain, the system shall serve the
  build at `abindran.com`.
- `REQ-BLOG-006` added. WHILE feature 001 is not `Delivered`, IF this
  PRD's `status` or the feature status file's `status` would become
  `Approved` or `Delivered`, THEN the system shall leave both
  unchanged.

## Acceptance

### REQ-BLOG-001

- Given the Astro version pinned at the spec gate and the build
  command from `REQ-HRN-019`
- When the build runs
- Then the output is static files built with that Astro version

### REQ-BLOG-002

- Given the build has run
- When a reader views the built pages
- Then every built page shows Shankaranaarayanan and no other author

### REQ-BLOG-003

- Given Markdown and MDX post files in the repository
- When the build runs
- Then every one of those files has its own page

### REQ-BLOG-004

- Given those stored posts
- When a reader uses the page the site provides for opening posts
- Then the reader can open every stored post

### REQ-BLOG-005

- Given the build
- When the build is inspected
- Then it records the domain `abindran.com`
- Given the owner has connected the host and set its DNS for that
  domain
- When a reader opens `abindran.com`
- Then the system serves that build there

### REQ-BLOG-006

- Given feature 001 is not `Delivered`
- When an approval would set this PRD or its feature status file to
  `Approved` or `Delivered`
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
