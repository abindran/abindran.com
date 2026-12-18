---
status: Draft
---

# Status

File: `SDD/prd/001-harness-and-ci/status.md`.

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: Spec

The [PRD](prd.md) is `Approved`. The [spec](spec.md) is
`Draft`.

## Approvals

| Date | Gate | Owner's words |
| --- | --- | --- |
| 2026-12-18 | PRD | "Approved 001 PRD." |

The full approval message was "Approved 001 PRD. - use
Claude code opus model if needed". The spec and the plan are
not approved.

## Inputs

- 2026-12-18. "the author must be able to write content,
  preview across platforms, and publish from their iPhone
  (mobile Safari / PWA-friendly responsive CMS workflow,
  touch-friendly editing, draft persistence, and one-tap
  publish from iOS)." Recorded in the constitution and the
  tech stack. The harness covers it with mobile Safari / iOS
  viewport testing in `REQ-HAR-006`.
- 2026-12-18. Owner decisions with the PRD approval, recorded
  in the PRD `Changes` section and the tech stack: pnpm and
  Node 22 LTS; Astro 5 for both apps, the blog with the
  Cloudflare adapter; `REQ-HAR-009` moved to `002-blog-v1`
  for laptop or desktop and iPhone authoring; SEO CI gate
  `REQ-HAR-010`; Sandpack and Godbolt rule; design drift
  check; WebKit iPhone viewport is enough; traceability CI,
  pre-commit hooks, first release `v0.1.0`, and the Wrangler
  deploy once the owner connects secrets; no unwanted,
  inline, or explanatory code comments.

## Review

Verdict: Changes needed

- PRD. No fresh-context review verdict was recorded before
  the owner approved it at Gate 2.
- Spec. Gate 4 fresh-context review of commit `d53bfd7` on
  2026-12-18. Verdict: Changes needed. The verdict stays
  Changes needed until a fresh review of the revision says
  Pass, or the owner decides. The author does not review
  this revision. Follow
  [review](../../_shared/skills/review/SKILL.md).
- Spec. Second Gate 4 fresh-context review of commit
  `a2cc5f7` on 2026-12-18. Verdict: Changes needed. No
  Blockers, six Should-fix, eleven Nits. The verdict stays
  Changes needed until a fresh review of the next revision
  says Pass, or the owner decides. The author does not
  review that revision.

### Findings, first review

Line numbers refer to `spec.md` at commit `d53bfd7`.

| # | Severity | Finding | State |
| --- | --- | --- | --- |
| 1 | Blocker | `custom-property-pattern` also rejects `var()` usage (`:305`) | Fixed. Declaration ban moved into the in-repo plugin, which checks declared names only |
| 2 | Should-fix | Function values pass strict-value; option name (`:282-284`) | Fixed. `ignoreFunctions: false`, `ignoreVariables: true`, `ignoreValues` |
| 3 | Should-fix | No `@astrojs/cloudflare` version line (`:58`, `:137-139`) | Fixed. Added to OQ-3 for owner confirmation |
| 4 | Should-fix | `@astrojs/check` not in the tech stack (`:137`) | Fixed. Added to OQ-3 for owner confirmation. Not added to the stack |
| 5 | Should-fix | `astro check` warnings do not fail (`:87`, `:115`) | Fixed. `--minimumFailingSeverity warning` |
| 6 | Should-fix | Trailing slash and URL normalization not pinned (`:88-92`, `:686`, `:688`) | Fixed. `trailingSlash: 'always'`, `build.format: 'directory'`, one URL rule, `/x` answers `308` to `/x/` |
| 7 | Should-fix | SEO check can pass on an empty crawl (`:652-673`, `:833`) | Fixed. `SEO_CRAWL_INCOMPLETE` and a fixture-site crawler test |
| 8 | Should-fix | Release runs `pnpm` before Node setup (`:766-770`) | Fixed. Setup and secret `env` listed before preflight |
| 9 | Should-fix | Spec location conflicts with the hard rules (`:7-13`, `:550-555`) | Open. Owner decision. Note kept |
| 10 | Nit | `testMatch` too broad (`:406-410`) | Fixed |
| 11 | Nit | Cancelled `push` run blocks a release (`:577`) | Fixed. Cancel only for `pull_request` |
| 12 | Nit | Traceability job installs a browser (`:594`) | Fixed |
| 13 | Nit | Robots rule rejects RFC 9309 lines (`:690`) | Fixed |
| 14 | Nit | `href="#"` fails (`:691`) | Fixed |
| 15 | Nit | Crawl scope unclear (`:657-660`) | Fixed |
| 16 | Nit | Pre-commit checks the working tree and adds style checks (`:715-718`) | Open. Owner decision |
| 17 | Nit | Rules stricter than the PRD or stack (`:339`, `:314-315`, `:688`, `:690`, `:52`) | Open. Owner decision |
| 18 | Nit | REQ-HAR-003 matrix gaps (`:827`) | Fixed. Includes a fixture `tokensFile` |
| 19 | Nit | REQ-HAR-001 and REQ-HAR-007 matrix gaps (`:825`, `:831`) | Fixed |
| 20 | Nit | "approved requirement" wording (`:511`) | Fixed. "active requirement" |
| 21 | Nit | Empty-object rule unclear (`:185`, `:243`) | Fixed. A nested empty object is a grouping node; an empty group is valid |
| 22 | Nit | Drift check assumes hex colors (`:530`) | Open. Owner awareness |
| 23 | Nit | pnpm 10 build-script approval (`:164`) | Fixed. `onlyBuiltDependencies` in `pnpm-workspace.yaml` |
| 24 | Nit | Exact versions missing from Owner-only (`:841-858`) | Fixed |
| 25 | Nit | Stale line in `SDD/_shared/traceability.md:12` | Open. The plan updates it at Deliver |
| 26 | Nit | Node 22 end of life on 2027-04-30 | Open. Owner awareness |

### Findings, second review

Line numbers refer to `spec.md` at commit `a2cc5f7`.

| # | Severity | Finding | State |
| --- | --- | --- | --- |
| 1 | Should-fix | `site-dist` download lands at `./main/dist` and `./blog/dist`, so `e2e` and `seo` find no build (`:655-657`) | Fixed. Download with `path: apps`; round trip described |
| 2 | Should-fix | `lint:styles` fails when no CSS file exists (`:142`, `:94`, `:98`) | Fixed. `--allow-empty-input` |
| 3 | Should-fix | `check-values.ts` flags examples in `.md` and `.mdx` code (`:362-370`) | Fixed. Fenced blocks and inline code spans skipped, positions kept |
| 4 | Should-fix | Missing-`dist` check could break `playwright test --list` (`:473-474`, `:658`) | Fixed. Check lives in the `webServer` command; `static.ts` exits when `--root` is missing |
| 5 | Should-fix | `trailingSlash: 'always'` fixes permanent public URLs (`:111-126`, `:88`) | Open. Owner decision |
| 6 | Should-fix | REQ-HAR-011 and REQ-HAR-012 wording confirmation not tracked (`prd.md:277-278`, `prd.md:296-297`) | Open. Owner decision. Added to the items below |
| 7 | Nit | Exact-version rule clashes with `workspace:*` (`:28-30`, `:87`, `:920`) | Fixed. `workspace:*` is the one exception |
| 8 | Nit | Port 4321 can reuse a running `astro dev` (`:470-473`) | Fixed. Ports 4810 to 4812 |
| 9 | Nit | Three failure output formats (`:42-45`, `:747-748`, `:372`) | Fixed. One form; tool output and the SEO test named as exceptions |
| 10 | Nit | Type-stripping `ExperimentalWarning` on stderr (`:35-37`, `:42-45`) | Fixed. Scripts run with `--disable-warning=ExperimentalWarning`. Whether Node 22.18 prints the warning was not verified |
| 11 | Nit | Sitemap glob lists `_`-prefixed files; dynamic routes need 002 work (`:92`) | Fixed. `_` names excluded; note for `002-blog-v1` added |
| 12 | Nit | Value-scan gaps: `scroll-m-[`, `scroll-p-[`, JS media queries, `el.style` (`:366-370`) | Fixed. All three closed; remaining limits named |
| 13 | Nit | "Version-neutral" Tailwind claim overstated (`:101-103`, `:245`, `:252-259`) | Fixed. Bridge named as the v3 JavaScript `theme` shape, tied to the future Tailwind decision |
| 14 | Nit | Breakpoint and z-index drift is one-way (`:596-597`) | Fixed. Two-way over a fixed token-line form; free prose named as a limit |
| 15 | Nit | V8 coverage misses child-process scripts (`:414-419`, `:979-983`) | Fixed. Scripts export functions tested in process |
| 16 | Nit | Pages project type (`:948-949`) | Fixed. OQ-4 proposes Direct Upload projects |
| 17 | Nit | REQ-HAR-003 and REQ-HAR-002 PRD wording (`:291-293`, `:216-217`, `:268-273`) | Open. From the approved PRD. A later PRD change can fix it |

### Open owner-confirmation items

- Finding 9. Amend AI root and the constitution, or approve
  the spec location in `SDD/prd/` as an exception on record,
  before Implement.
- Finding 16. Confirm the pre-commit hook checks the working
  tree, not the staged content, and confirm it runs
  `lint:styles` and `lint:design-values` beyond the PRD.
- Finding 17. Confirm each stricter rule: REQ-HAR-004 fails
  on lint warnings; `<style>` blocks and `style=` attributes
  are banned; a crawled page missing from the sitemap fails;
  `Disallow: /` fails; the new `packages/*` workspace.
- Finding 22. The drift check compares colors with the
  `DESIGN.md` hex, so `tokens.json` colors must be hex.
- Finding 26. Node 22 reaches end of life on 2027-04-30.
- Second review, finding 5. Confirm the `trailingSlash:
  'always'` URL form, such as `/posts/x/`, for every
  canonical URL, sitemap entry, and future cross-post
  `canonical_url`.
- Second review, finding 6. Confirm the wording of
  REQ-HAR-011 and REQ-HAR-012, as the PRD asks at the spec
  gate.
- Finding 17 now also covers the value scan's ban on
  `.style` access and `setAttribute('style', ...)` in script,
  which extends the `style=` ban.
- OQ-1 to OQ-6 in the [spec](spec.md#open-questions). OQ-3
  now also asks for `@astrojs/cloudflare` and
  `@astrojs/check`.

## Validation

Each check is one of `local`, `CI`, `unavailable`, or `not applicable`.

| Check | Record |
| --- | --- |
| Link check of changed SDD files | local |
| `@google/design.md lint` on `SDD/design/DESIGN.md` | local |
| Vitest | not applicable |
| Playwright | not applicable |
| TypeScript | not applicable |
| Stylelint | not applicable |
| Build | not applicable |
| SEO check | not applicable |
| Traceability check | not applicable |
| GitHub Actions | unavailable |

`@google/design.md lint` 0.5.0 reported 0 errors, 0 warnings,
and 6 infos on 2026-12-18. The local link check reported no
broken relative links in the changed files. No code exists
yet, so the code checks did not run.

NEVER record a check as passed that did not run.
