# Tech stack

Versions are not pinned in this file yet. When the owner
names a version, it is exact. NEVER use `^` or `~`.
NEVER name a tool here that the owner has not approved.
Feature 001 reads this file and does not invent pins.
The owner named major lines on 2026-12-18, and at the 001
spec gate on 2026-12-18 approved the Node floor, the pnpm
major line, and the tools below. Exact versions are still not
named. Each one is resolved at implementation from the
lockfile as an exact version, and the owner reviews it in
that pull request.

## Runtime and package manager

- MUST use pnpm on major line 10. `packageManager` names
  an exact pnpm version.
- MUST use Node 22 LTS, at or above 22.18.0.
- The lockfile is `pnpm-lock.yaml`.

## Workspace

- MUST be one monorepo.
- MUST contain `apps/main` and `apps/blog`.
- `apps/main` is the site at `abindran.com`.
- `apps/main` MUST show a Blog link in navigation to
  `https://blog.abindran.com`.
- `apps/blog` is the site at `blog.abindran.com`.
- `apps/main` MUST use Astro 5 with `output: 'static'`.
- Both apps MUST set `trailingSlash: 'always'`. Page URLs,
  canonical URLs, and sitemap entries end in `/`, such as
  `/posts/x/`.
- `astro check` MUST use `@astrojs/check`, on a release
  whose peer range accepts Astro 5.
- MUST commit the lockfile.
- CI MUST install from that lockfile without updating it.
  With pnpm that is `pnpm install --frozen-lockfile`.

## Blog

`apps/blog` uses this stack.

- MUST use Astro as a hybrid SSG.
- MUST use Astro 5, static by default (`output: 'static'`),
  with the Cloudflare adapter `@astrojs/cloudflare` on the
  last major line that supports Astro 5. Only a route that
  runs on a request opts out of prerendering.
- MUST host on Cloudflare Pages.
- Routes that run on a request MUST use Cloudflare Pages
  Functions or Workers.
- MUST use Cloudflare D1 for privacy-first custom analytics
  and live view counts.
- MUST use Keystatic as the Git-backed headless CMS.
- MUST use Resend for newsletter signup and broadcasts.
- MUST use Expressive Code for syntax highlighting and a
  copy control.
- MUST use KaTeX for LaTeX math.
- MUST use Mermaid for diagrams.
- MUST use Pagefind for static search.
- MUST use Giscus, backed by GitHub Discussions, for
  comments.
- Interactive code sandboxes MUST be able to use Sandpack or
  Godbolt.
- A JavaScript, TypeScript, React, HTML, or CSS sandbox MUST
  use Sandpack.
- A C, C++, Rust, or Linux snippet sandbox MUST use Godbolt
  (Compiler Explorer).
- The blog feature implements sandboxes. Feature 001 does not.

## Content

- The homepage MUST be one chronological feed of Posts,
  Notes, and Series.
- Each feed item MUST show a Post, Note, or Series badge.
- The homepage MUST show a short intro bio above the feed.
- Posts MUST live under `/posts`.
- Notes and TILs MUST live under `/notes`.
- Series MUST live under `/series`. A Linux series is one
  series.
- Tags MUST be available on entries.
- The blog MUST publish an RSS feed.

## Distribution

This section records the planned distribution behavior. The
upcoming blog feature PRD is the expected home for the
connectors. Feature 001 records the iPhone authoring
requirement in its PRD. The owner decides at Gate 1 whether
001 implements that workflow or only the Playwright viewport
that will verify it. The CMS and the harness MUST stay
compatible with the platforms below.
The owner decided on 2026-12-18: feature `002-blog-v1`
implements the CMS workflow and the connectors. Feature 001
keeps only the Playwright viewports that verify it.

- A cross-post MUST publish the full article.
- `canonical_url` MUST be the article URL on
  `blog.abindran.com`.
- The CMS MUST publish a companion post, with a live preview
  per platform, for Dev.to, Hashnode, Medium, X (Twitter),
  LinkedIn, Bluesky, Reddit, Telegram, and WhatsApp.

## Authoring

- The author MUST be able to write content, preview it across
  platforms, and publish from a laptop or desktop and from an
  iPhone.
- Draft persistence, per-platform previews, and one-tap
  publish MUST work on both laptop or desktop and iPhone.
- The CMS workflow MUST be responsive, mobile Safari, and
  PWA-friendly.
- Editing MUST be touch-friendly.
- A draft MUST persist across a reload.
- Publish from iOS MUST be one tap.

## Design

- Design values MUST come from [design source](../design/README.md).
- The token file is `SDD/design/tokens/tokens.json`.
- A Node script that uses only Node built-ins MUST generate
  CSS custom properties and the Tailwind theme bridge from
  that file.
- Stylelint `declaration-strict-value` MUST enforce the
  design source rules for `color`, `background-color`,
  `font-family`, and `z-index`.
- CI MUST run `@google/design.md lint` on
  `SDD/design/DESIGN.md`.
- CI MUST fail when `SDD/design/DESIGN.md` and
  `SDD/design/tokens/tokens.json` disagree. Empty token
  objects stay valid until the owner supplies values.

## SEO

SEO is non-negotiable.

- Every page MUST have exactly one non-empty `<title>`, one
  non-empty `<meta name="description">`, and one
  `<link rel="canonical">`.
- A title or description MUST NOT repeat on two pages of the
  same site.
- Each site MUST serve a valid `sitemap.xml` and a valid
  `robots.txt`.
- An internal link MUST NOT be broken.
- CI MUST fail on a missing or duplicate title or
  description, a missing canonical, an invalid `sitemap.xml`
  or `robots.txt`, or a broken internal link.

## Tests

This section is the only home for the `tests/` and
`automation/` layouts.

- MUST use Vitest.
- Vitest coverage MUST use `@vitest/coverage-v8` with a
  90 percent threshold for lines, branches, functions, and
  statements.
- Vitest tests MUST live under `tests/`.
- A Vitest test name MUST include `[REQ-...]`. Follow
  [traceability](../_shared/traceability.md).
- MUST use Playwright.
- Playwright tests MUST live under `automation/`.
- A Playwright test MUST carry the `@REQ-...` tag.
- Playwright MUST capture screenshots for visual QA and
  MUST keep those screenshots as artifacts.
- Playwright MUST include a mobile Safari / iOS viewport
  project. Use WebKit with an iPhone viewport. That project
  is how the harness covers the iPhone authoring workflow.
- Playwright MUST also include a desktop project.
- WebKit at an iPhone viewport is enough for CI. There is no
  physical iOS device lab.

## Checks

- MUST typecheck with TypeScript.
- Lint MUST fail on any warning.
- Lint MUST use ESLint with `typescript-eslint` and
  `eslint-plugin-astro`.
- Format MUST use Prettier.
- Prettier MUST format `.astro` files with
  `prettier-plugin-astro`, pinned at exactly `1.1.2`. The
  owner approved the plugin at Gate 6 on 2026-12-18 with
  "Defaults , approved 001 plan".
- The build MUST produce `apps/main` and `apps/blog`.
- A traceability check MUST fail on an untested requirement
  ID or an orphan test. Follow
  [traceability](../_shared/traceability.md).
- A pre-commit hook MUST run lint and the format check.

## CI and host

- GitHub Actions MUST run on every pull request: install,
  typecheck, lint, Stylelint, `@google/design.md lint`,
  the token codegen check, Vitest, Playwright (including
  the iOS viewport and screenshot capture), and the build.
- That run MUST also include the SEO check, the design drift
  check, and the traceability check.
- Deploys MUST use Wrangler to Cloudflare Pages from the
  release workflow in [git](../_shared/skills/git/SKILL.md).
  Deploys stay off until the owner connects the Cloudflare
  secrets.
- `apps/main` is served at `abindran.com` on Cloudflare Pages.
- `apps/blog` is served at `blog.abindran.com` on Cloudflare
  Pages.
- The Cloudflare Pages projects are `abindran-main` for
  `apps/main` and `abindran-blog` for `apps/blog`. Both are
  Direct Upload projects.
- Tagging and version bump rules live only in
  [git](../_shared/skills/git/SKILL.md). NEVER restate them
  here.
