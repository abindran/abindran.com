---
status: Draft
---

# Status

File: `SDD/prd/001-harness-and-ci/status.md`.

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: Verify

The [PRD](prd.md) is `Approved`. The [spec](spec.md) is
`Approved`. The [plan](plan.md) is `Approved`. The owner
approved it at Gate 6 on 2026-12-18, which is the owner
decision the plan review verdict allows. `status` moved from
`Draft` to `Approved` in one change, with no separate
`Ready` change. Gate 7 wrote [tasks](tasks.md). Gate 8
implemented phases A1 to A7 in the working tree. Gate 9 wrote
the tests for phases B1 to B7, and every task in
[tasks](tasks.md) is ticked. The Gate 10 fresh-context code
review on 2026-12-18 gave the verdict Pass. See
[Review](#review). Every plan check passed locally after the
review fixes. See [Validation](#validation). Nothing is
committed yet. The next step is Gate 11 (Verify): commit and
open the pull request per
[git](../../_shared/skills/git/SKILL.md), listing the open
owner items below. See
[Implementation notes](#implementation-notes).

## Approvals

| Date | Gate | Owner's words |
| --- | --- | --- |
| 2026-12-18 | PRD | "Approved 001 PRD." |
| 2026-12-18 | Spec | "Approve 001 spec" |
| 2026-12-18 | Plan | "Defaults , approved 001 plan" |

The full PRD approval message was "Approved 001 PRD. - use
Claude code opus model if needed". The full spec approval
message was "Approve 001 spec". It approved commit `9dce0f5`
with the Gate 4 defaults shown to the owner: OQ-1 to OQ-5,
the `trailingSlash: 'always'` URL form, the wording of
REQ-HAR-011 and REQ-HAR-012, placeholder home page titles
and descriptions, Draft specs kept in `SDD/prd/` until
Deliver, and the no-comments code rule.

The full plan approval message was "Defaults , approved 001
plan". It approved the plan at commit `d9dbe28` with these
defaults:

1. `prettier-plugin-astro` is approved, so Prettier formats
   `.astro` files. Recorded in the
   [tech stack](../../project/tech-stack.md), the
   [spec](spec.md), and the [plan](plan.md).
2. OQ-6. A first-parent subject without a valid `[TYPE]`
   prefix is ignored when the version bump is computed. The
   first release stays `v0.1.0`.
3. The spec edits made after the Gate 4 approval, listed
   below, are accepted: the placeholder descriptions
   `abindran.com home page.` and
   `blog.abindran.com home page.` until `002-blog-v1`, the
   root devDependencies list, and the Owner-only Pages step.

### Spec edits after the Gate 4 approval

The owner approved commit `9dce0f5`. The edits below were
listed for the owner to acknowledge or reject at Gate 6.
The owner accepted them on 2026-12-18 with "Defaults ,
approved 001 plan".

Made in commit `bb2b0eb`:

- `status: Approved`, and the resolution notes under OQ-1 to
  OQ-5 and the Gate 4 review items.
- [Apps](spec.md#apps): placeholder descriptions
  `abindran.com home page.` and
  `blog.abindran.com home page.` defined by the author. The
  OQ-5 default shown to the owner had placeholder titles,
  and descriptions written by the owner.
- `prettier-plugin-astro` kept from the OQ-1 proposal,
  against the default shown to the owner, which named
  Prettier without it.
- The root devDependencies list rewritten to name the OQ-1,
  OQ-2, and OQ-3 tools.
- The Owner-only Pages step and variables rewritten for the
  OQ-4 names and Direct Upload type.

Made in the Gate 6 revision:

- The opening note says `status` moved from `Draft` to
  `Approved` in one commit, with no separate `Ready` commit.
- OQ-1 and the devDependencies list record
  `prettier-plugin-astro` as a proposal pending owner
  confirmation at Gate 6, not approved.
- OQ-6 says the plan stops before phase A7 until the owner
  settles it.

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
- 2026-12-18. Owner decisions with the spec approval,
  recorded in the spec's open questions and the tech stack:
  ESLint with `typescript-eslint` and `eslint-plugin-astro`,
  and Prettier; `@vitest/coverage-v8` at 90 percent; pnpm 10,
  a Node 22.18.0 floor, Astro 5 with `@astrojs/cloudflare`
  and `@astrojs/check`; Direct Upload Pages projects
  `abindran-main` and `abindran-blog`; `trailingSlash:
  'always'`; REQ-HAR-011 and REQ-HAR-012 wording confirmed;
  placeholder home page titles and descriptions; specs stay
  in `SDD/prd/` until Deliver; no unwanted, inline, or
  explanatory code comments, TSDoc on exports only.

## Review

Verdict: Pass. The Gate 10 fresh-context code review of the
working tree on `feature__001_harness_and_ci` (base
`d9dbe28`) on 2026-12-18 found 0 Blockers, 1 Should-fix, and
4 Nits. The Should-fix is fixed. One earlier owner item is
still open and goes in the pull request. See
[Findings, code review](#findings-code-review). Follow
[review](../../_shared/skills/review/SKILL.md).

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
- Spec. No fresh-context review of commit `9dce0f5` was
  recorded. The owner approved that commit at Gate 4 on
  2026-12-18, which is the owner decision the bullet above
  allows.
- Plan. Drafted on 2026-12-18 in commit `bb2b0eb`.
- Plan. Gate 6 fresh-context review of commit `bb2b0eb` on
  2026-12-18. Verdict: Changes needed. 1 Blocker, 5
  Should-fix, 10 Nits. The owner approved the revision at
  Gate 6 on 2026-12-18, which is the owner decision this
  verdict allows.
- Code. Gate 10 fresh-context review of the working tree on
  2026-12-18. Verdict: Pass. 0 Blockers, 1 Should-fix
  (fixed), 4 Nits.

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
| 9 | Should-fix | Spec location conflicts with the hard rules (`:7-13`, `:550-555`) | Resolved 2026-12-18 by the owner: "Approve 001 spec". Specs stay in `SDD/prd/` until Deliver |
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
| 25 | Nit | Stale line in `SDD/_shared/traceability.md:12` | Open. Not work the spec requires, so the plan does not edit it. The owner decides whether a separate change fixes it |
| 26 | Nit | Node 22 end of life on 2027-04-30 | Open. Owner awareness |

### Findings, second review

Line numbers refer to `spec.md` at commit `a2cc5f7`.

| # | Severity | Finding | State |
| --- | --- | --- | --- |
| 1 | Should-fix | `site-dist` download lands at `./main/dist` and `./blog/dist`, so `e2e` and `seo` find no build (`:655-657`) | Fixed. Download with `path: apps`; round trip described |
| 2 | Should-fix | `lint:styles` fails when no CSS file exists (`:142`, `:94`, `:98`) | Fixed. `--allow-empty-input` |
| 3 | Should-fix | `check-values.ts` flags examples in `.md` and `.mdx` code (`:362-370`) | Fixed. Fenced blocks and inline code spans skipped, positions kept |
| 4 | Should-fix | Missing-`dist` check could break `playwright test --list` (`:473-474`, `:658`) | Fixed. Check lives in the `webServer` command; `static.ts` exits when `--root` is missing |
| 5 | Should-fix | `trailingSlash: 'always'` fixes permanent public URLs (`:111-126`, `:88`) | Resolved 2026-12-18 by the owner: "Approve 001 spec". `trailingSlash: 'always'` |
| 6 | Should-fix | REQ-HAR-011 and REQ-HAR-012 wording confirmation not tracked (`prd.md:277-278`, `prd.md:296-297`) | Resolved 2026-12-18 by the owner: "Approve 001 spec". Wording confirmed |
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

### Findings, plan review

Line numbers refer to commit `bb2b0eb`. Paths without a
folder are in `SDD/prd/001-harness-and-ci/`.

| # | Severity | Finding | State |
| --- | --- | --- | --- |
| 1 | Blocker | Tech stack names `prettier-plugin-astro`, which the owner was not shown (`SDD/project/tech-stack.md:178`, `:7-9`; `plan.md:97`) | Fixed. Tech stack says "Format MUST use Prettier." The plugin is a proposal pending owner confirmation at Gate 6 in `spec.md`, `plan.md` A1, and this file |
| 2 | Should-fix | A7 writes `next-version.ts` with OQ-6 open, against the spec (`plan.md:365-368`; `spec.md:1188-1190`) | Fixed. A7 MUST NOT start until the owner settles OQ-6. The spec's OQ-6 note says so |
| 3 | Should-fix | Plan skips Gate 7 (Tasks) (`plan.md:28-37`, `:64`) | Fixed. Gate 7 writes `tasks.md` from the approved plan, with REQ IDs, before Gate 8. `tasks.md` is not written |
| 4 | Should-fix | A1 and A2 add no devDependencies (`plan.md:88-91`, `:149-167`) | Fixed. A1 adds the root tools and the app `astro` and `@astrojs/cloudflare` dependencies. A2 adds `stylelint`, `stylelint-declaration-strict-value`, `@google/design.md` |
| 5 | Should-fix | `unit` and `e2e` have no stated Gate 8 result (`plan.md:358`) | Fixed. A3 adds `pnpm test:coverage`, A4 adds `pnpm e2e`, both non-zero. A7 names each job's result |
| 6 | Should-fix | Spec changed after the owner approved `9dce0f5` (`status.md:27-33`; `spec.md:1108-1114`, `:1171-1178`) | Fixed. Listed under "Spec edits after the Gate 4 approval" for the owner to acknowledge at Gate 6 |
| 7 | Nit | "Two Playwright specs" names one (`plan.md:50-54`) | Fixed |
| 8 | Nit | `git status --porcelain` does not prove same bytes (`plan.md:173`) | Fixed. `sha256sum` compared across two runs, then `pnpm tokens:check` |
| 9 | Nit | Scratch lint-error file must be Prettier-clean (`plan.md:321`) | Fixed |
| 10 | Nit | `vitest list --json` may exit non-zero with no files (`plan.md:320`) | Fixed. Either failure is the expected Gate 8 result |
| 11 | Nit | B1 omits `REQ-HAR-006` (`plan.md:388`, `:472`) | Fixed |
| 12 | Nit | `grep` does not prove every `uses:` is pinned (`plan.md:359`) | Fixed. Counts compared |
| 13 | Nit | `traceability.md` edit not required; Gate 12 branch unstated (`plan.md:427-431`) | Fixed. Edit removed, finding 25 stays open for the owner. Gate 12 commits go on `feature__001_harness_and_ci` before merge |
| 14 | Nit | Plan claims every path comes from the spec (`plan.md:13-15`) | Fixed. The five plan-named paths are listed |
| 15 | Nit | `typecheck` listed twice in A2; "major lines" overstated (`plan.md:149-150`, `:160-161`, `:68-69`) | Fixed |
| 16 | Nit | Spec claims a `Ready` step; plan `Draft`; phase `Plan` (`spec.md:9-10`; `status.md:13`; `plan.md:2`) | Fixed. Spec says `Draft` to `Approved` in one commit. Phase is "Review the plan". The plan stays `Draft` until a Pass or owner decision, then moves to `Ready` |

### Findings, code review

Gate 10, 2026-12-18. Fresh-context review of the uncommitted
working tree against the [spec](spec.md), the
[plan](plan.md), the [tech stack](../../project/tech-stack.md),
and the [AI root](../../AI_ROOT.md). Line numbers refer to
the working tree after the fixes.

Checked with no finding: no inline or explanatory comments
in any new `.ts`, `.mjs`, `.astro`, `.css`, `.yml`, `.yaml`,
or shell file, and TSDoc only on exports; every dependency
in the four `package.json` files is an exact version or
`workspace:*`; `git diff d9dbe28 -- SDD/design/` is empty, so
`tokens.json` keeps six empty groups and `DESIGN.md` is
unchanged; `.gitignore` covers `node_modules/`, `dist/`,
`.astro/`, `coverage/`, `test-results/`, and
`playwright-report/`, and `git status` shows no scratch file;
`.githooks/pre-commit` is mode `0755`, `core.hooksPath` is
`.githooks`, and the hook exits `0` on this tree; the
traceability matrix rows all have tests; every workflow
`uses:` is pinned to a 40-character SHA; the release bump
table matches the git skill.

| # | Severity | Finding | State |
| --- | --- | --- | --- |
| 1 | Should-fix | `SEO_LINK_BROKEN` check threw `URIError: URI malformed` on a link fragment with a bad percent escape, such as `#%zz`. The SEO check then crashed with a stack trace and no `<code> <site> <path> <detail>` line (`scripts/seo/rules.ts:490`) | Fixed. A malformed fragment is compared as written, so it reports `SEO_LINK_BROKEN ... has no element with id "%zz"`. Test added in `tests/seo/rules.test.ts:513` |
| 2 | Nit | `concurrency` groups `push` runs by ref. GitHub keeps one pending run per group and cancels an older pending one, so three quick merges to `main` can leave one squash commit with no `ci-pass` (`.github/workflows/ci.yml:14-16`) | Open. The code follows the spec text "group by workflow and ref". Owner decides whether to group `push` runs by SHA |
| 3 | Nit | With the `tag` input, the release does not check that the tagged commit is reachable from `origin/main` (`.github/workflows/release.yml:58-67`) | Open. Spec step 4 does not require it. Tag protection, owner-only, limits who can create a `v*` tag |
| 4 | Nit | Sitemap `<loc>` text is not XML-escaped (`apps/main/src/pages/sitemap.xml.ts:54`, same in `apps/blog`) | Open. No 001 page name needs escaping, and the SEO check fails on invalid XML. `002-blog-v1` can escape it when it adds dynamic routes |
| 5 | Nit | Root `tsconfig.json` adds `lib` with `DOM` and `skipLibCheck: true`, which the spec's option list does not name (`tsconfig.json:10`, `:14`) | No change. `DOM` types the `page.evaluate` callbacks in `automation/`. The spec's listed options are all set |

Still open from Gate 8, not a new finding: `engines.node` is
`>=22.18.0` (`package.json:8`), and the spec says "restricted
to the 22 line". The code and the spec disagree, so the owner
decides. The reviewer did not change it. See
[Implementation notes](#implementation-notes).

### Open owner-confirmation items

Settled by the owner on 2026-12-18 with "Approve 001 spec":
first review finding 9, second review findings 5 and 6, and
OQ-1 to OQ-5. See the [spec](spec.md#open-questions).

Settled by the owner on 2026-12-18 with "Defaults ,
approved 001 plan": the plan, OQ-6,
`prettier-plugin-astro`, and the spec edits made after the
Gate 4 approval.

Still open. These were not among the defaults the owner
confirmed, so the approvals do not settle them. The
[plan](plan.md) follows the spec text as a working default
that is not owner-confirmed.

- Finding 16. Confirm the pre-commit hook checks the working
  tree, not the staged content, and confirm it runs
  `lint:styles` and `lint:design-values` beyond the PRD.
- Finding 17. Confirm each stricter rule: REQ-HAR-004 fails
  on lint warnings; `<style>` blocks and `style=` attributes
  are banned; a crawled page missing from the sitemap fails;
  `Disallow: /` fails; the new `packages/*` workspace; the
  value scan's ban on `.style` access and
  `setAttribute('style', ...)` in script.
- Finding 22. The drift check compares colors with the
  `DESIGN.md` hex, so `tokens.json` colors must be hex.
- Finding 26. Node 22 reaches end of life on 2027-04-30.

## Implementation notes

Gate 8, 2026-12-18. Phases A1 to A7 are in the working tree
on `feature__001_harness_and_ci`. Nothing is committed. The
owner reviews these items in the implementation pull request.
None of them is an owner approval.

Exact versions, resolved from the registry with no `^` or
`~`:

| Package | Version | Where |
| --- | --- | --- |
| pnpm (`packageManager`) | `10.34.10` | root |
| `astro` | `5.18.2` | both apps |
| `@astrojs/cloudflare` | `12.6.13`, peer `astro ^5.7.0`. 13.x and later need Astro 6 | `apps/blog` |
| `@astrojs/check` | `0.9.12` | root |
| `typescript` | `5.9.3`. Astro 5's `tsconfck` and `zod-to-ts` peer on TypeScript 5, and `@astrojs/check` and `typescript-eslint` do not accept 7.x | root |
| `eslint` | `10.17.0` | root |
| `typescript-eslint` | `8.76.0` | root |
| `eslint-plugin-astro` | `3.2.3` | root |
| `prettier` | `3.10.3` | root |
| `prettier-plugin-astro` | `1.1.2` | root |
| `stylelint` | `18.2.0` | root |
| `stylelint-declaration-strict-value` | `1.13.0` | root |
| `@google/design.md` | `0.5.0` | root |
| `vitest`, `@vitest/coverage-v8` | `5.1.2` | root |
| `@playwright/test` | `1.66.1` | root |
| `wrangler` | `4.176.0` | root |

`onlyBuiltDependencies` is an empty list. Install, build, and
the Playwright run work with the build scripts of `esbuild`,
`sharp`, and `workerd` skipped. pnpm prints an "Ignored build
scripts" notice for them.

Action pins in both workflows: `actions/checkout` v7.0.1
`3d3c42e5aac5ba805825da76410c181273ba90b1`,
`actions/setup-node` v7.2.0
`8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`, `actions/cache`
v6.1.0 `55cc8345863c7cc4c66a329aec7e433d2d1c52a9`,
`actions/upload-artifact` v7.0.2
`cf430e030ddbb5b0abf93d22962f4752f3646cd9`,
`actions/download-artifact` v8.0.2
`9000827ccba6bdab643e8b6fd33ac0654aef8333`.

Owner decisions needed. The code does not settle these:

- `engines.node`. The spec says "restricted to the 22 line
  at or above" 22.18.0. The implementation request on
  2026-12-18 asked for `>=22.18.0`, so that Node 22.18 and
  later and Node 24 both install. `package.json` has
  `>=22.18.0`. `.nvmrc` is `22`, so CI runs Node 22. The
  owner decides whether `engines.node` stays `>=22.18.0`,
  which needs a spec change, or becomes `>=22.18.0 <23`.
- Node floor of the pinned tools. `engine-strict=true` makes
  pnpm refuse a dependency whose `engines` rejects the
  running Node. `eslint-plugin-astro` 3.2.3 needs
  `^22.22.3`, `stylelint` 18.2.0 needs `^22.22.2`, and
  `wrangler` 4.176.0 needs `>=22.19.0`. So the effective
  Node 22 floor is 22.22.3, above the 22.18.0 in the spec
  and the tech stack. CI reads `22` from `.nvmrc` and gets
  the latest 22.x, which meets it. The owner decides whether
  to raise the floor or pin older tool releases.
- `@types/node`. It is not a direct dependency, because the
  tech stack does not list it and the plan says to stop and
  ask before adding one. The root `tsc` run gets Node types
  only through `vitest.config.ts`: Vite's type declarations
  reference `node`, so pnpm's auto-installed `@types/node`
  26.6.12, a Vite peer, is pulled in. `pnpm typecheck` passes
  today, but that path is incidental and checks Node 22
  scripts against Node 26 types. The owner decides whether
  to add `@types/node` on the 22 line as a root
  devDependency.

Other notes:

- The blog build and `astro check` print a `@astrojs/cloudflare`
  notice about the `SESSION` KV binding and a warning that
  Cloudflare does not support `sharp` at runtime. Neither
  fails a check. The spec's blog config is only
  `adapter: cloudflare()`, so no adapter option was added.
- The SEO fixture site uses the production origin
  `https://seo-fixture.test`, a reserved name. It is never
  requested. The crawler maps it to port 4812.
- `release:next-version --to HEAD` prints `none` on this
  branch, because no first-parent subject has a `[TYPE]`
  prefix. After the `[FEATURE]` squash merge it gives
  `v0.1.0`.
- Both workflows set `defaults.run.shell: bash`, so a failing
  command in a pipe, such as `wrangler ... | tee`, fails the
  step.

Gate 9, 2026-12-18. Tests B1 to B7 are in the working tree.
Nothing is committed.

- `scripts/design/lint.ts` changed at Gate 9 for
  `REQ-HAR-004`. `designmdBin()` used `import.meta.resolve`,
  which the Vitest module runner does not support, so the
  in-process tests the spec's Conventions require could not
  call it. It now finds the installed `@google/design.md`
  `package.json` with `findPackageJSON` from `node:module`
  (Node 22.14 and later, inside the 22.18.0 floor) and runs
  that package's `designmd` bin entry. `pnpm design:lint`
  behaves the same. The Gate 10 reviewer checks this change.
- `vitest list --json` counts a call to any helper whose name
  ends in `Test`, such as `vitestTest(...)`, as a test. The
  traceability test helpers are named `vitestEntry` and
  `playwrightEntry` for that reason.
- `automation/viewport/iphone.spec.ts` checks touch support
  with `"ontouchstart" in window`. WebKit on Linux reports
  `navigator.maxTouchPoints` as `0` even with the
  `iPhone 15` descriptor's `hasTouch: true`.
- Test fixtures added: `tests/fixtures/styles/tokens.css`
  declares one placeholder custom property per checked group
  with the value `fixture`, for the Stylelint `tokensFile`
  option. `tests/fixtures/design/error.md` and
  `tests/fixtures/design/warning.md` trigger a `broken-ref`
  error and a `section-order` warning. No fixture is a design
  value. `SDD/design/tokens/tokens.json` and
  `SDD/design/DESIGN.md` are unchanged.
- Shared test helpers live in `tests/helpers.ts` and
  `tests/workflow-text.ts`. They are not test files, because
  `test.include` matches only `*.test.ts`.

## Validation

Each check is one of `local`, `CI`, `unavailable`, or `not applicable`.

| Check | Record |
| --- | --- |
| Link check of changed SDD files | local |
| `@google/design.md lint` on `SDD/design/DESIGN.md` | local |
| `pnpm install --frozen-lockfile` | local |
| Token codegen check | local |
| Vitest with coverage | local |
| Playwright `desktop-chromium` | local |
| Playwright `iphone-webkit` | local |
| Playwright `seo` | local |
| TypeScript | local |
| ESLint | local |
| Prettier | local |
| Stylelint | local |
| Design-value scan | local |
| Design drift check | local |
| Build | local |
| SEO check | local |
| Traceability check | local |
| Pre-commit hook | local |
| Release preflight and next version | local |
| Node 22 run | unavailable |
| GitHub Actions | unavailable |

`@google/design.md lint` 0.5.0 reported 0 errors, 0 warnings,
and 6 infos on 2026-12-18, at Gate 4 and again with the
Gate 5 plan. The local link check of the changed files
(`spec.md`, `status.md`, `plan.md`, `tech-stack.md`) reported
no broken relative links or anchors with the Gate 5 plan and
again with the Gate 6 revision. No code exists yet, so the
code checks did not run. The Gate 6 review of `bb2b0eb` is
recorded under Review. The revision has not been reviewed.

Gate 8 local results on 2026-12-18, Node 24.24.0 and pnpm
10.34.10. Node 22 was not available on this machine, so no
check ran on Node 22.

- Exit `0`: `pnpm install --frozen-lockfile`,
  `pnpm tokens:check`, `pnpm typecheck`, `pnpm lint`,
  `pnpm format:check`, `pnpm lint:styles` (no CSS file),
  `pnpm lint:design-values`, `pnpm design:lint` (0 errors,
  0 warnings, 6 infos), `pnpm design:drift`, `pnpm build`,
  `pnpm seo:check` (both sites, no failures).
- `pnpm tokens:generate` twice gave equal `sha256sum`
  lists. `tokens.css` is `:root {\n}\n`.
- Expected Gate 8 failures, from the plan: `pnpm test` and
  `pnpm test:coverage` exit `1` with "No test files found";
  `pnpm e2e` exits `1` with "No tests found";
  `pnpm traceability` exits `1` and names every active
  requirement except `REQ-HAR-010` as having no tagged test.
  `vitest list --json` exited `0`, so the check reached the
  requirement step.
- Scratch checks, each reverted: `color: red` and other
  literals fail `pnpm lint:styles`; a `<style>` block fails
  `pnpm lint:design-values` with one
  `lint:design-values: <file>:<line>:<column>: <reason>`
  line; an empty blog description fails `pnpm seo:check`
  with `SEO_DESCRIPTION_MISSING blog /`; a crawl of the
  fixture site gave only
  `SEO_LINK_BROKEN fixture / https://seo-fixture.test/missing/ returned 404`
  and requested `/` and the sitemap-only `/orphan/`.
- `pnpm serve:static`: missing `--root` exits `1` with
  `run pnpm build first`; `/`, `/sitemap.xml`, `/robots.txt`
  return `200` with `text/html`, `application/xml`, and
  `text/plain`; `/nope/` returns `404`; `/../package.json`
  returns `403`; `/x` returns `308` to `/x/`.
- `playwright test --list` loads the config with no `dist`.
- `env -u CLOUDFLARE_API_TOKEN pnpm release:preflight`
  exits `1` with
  `release:preflight: deploy secrets not connected; no tag created`.
- Pre-commit hook, run directly with no commit made: a lint
  error exits `1` with the ESLint output; a format error
  exits `1` and prints `run pnpm format, then stage the
  changes`; a clean tree exits `0`. `pnpm install` set
  `core.hooksPath` to `.githooks`.
- Workflow files: every `uses:` is pinned to a 40-character
  SHA (25 of 25 in `ci.yml`, 2 of 2 in `release.yml`).
- WebKit downloaded, but this machine lacks its system
  libraries, so the `iphone-webkit` project cannot run here.
  CI installs them with `playwright install --with-deps`.

Gate 9 local results on 2026-12-18, Node 24.24.0 and pnpm
10.34.10. Node 22 was not available on this machine, so no
check ran on Node 22. CI runs Node 22 from `.nvmrc`.

- WebKit system libraries were installed on this machine with
  `sudo playwright install-deps webkit`, so `iphone-webkit`
  ran locally. Chromium and WebKit were installed with
  `pnpm exec playwright install chromium webkit`, exit `0`.
- Exit `0`: `pnpm install --frozen-lockfile`,
  `pnpm tokens:check`, `pnpm typecheck` (`tsc` clean;
  `astro check` 0 errors and 0 warnings in both apps),
  `pnpm lint`, `pnpm format:check`, `pnpm lint:styles` (no
  CSS file), `pnpm lint:design-values`, `pnpm design:lint`,
  `pnpm design:drift`, `pnpm build`,
  `pnpm release:next-version` (prints `none` on this branch).
- `pnpm test:coverage`: exit `0`. 20 test files, 186 tests
  passed. Coverage over `scripts/**/*.ts`: statements 97.46%
  (845/867), branches 91.41% (543/594), functions 98.65%
  (147/149), lines 97.52% (829/850). Threshold 90% each.
- `pnpm e2e`: exit `0`. 5 passed: `desktop-chromium` main and
  blog home; `iphone-webkit` main and blog home and
  `viewport/iphone.spec.ts`. Full-page screenshots under
  `test-results/`: `main-home.png` and `blog-home.png` in
  each project, and `iphone-viewport.png`, each also attached
  to `playwright-report/`.
- `pnpm seo:check`: exit `0`. 2 passed: `seo.spec.ts` with no
  failures on both sites, and `crawler.spec.ts`, which got
  exactly
  `SEO_LINK_BROKEN fixture / https://seo-fixture.test/missing/ returned 404`
  and requested `/` and `/orphan/`.
- `pnpm traceability`: exit `0`, phase `Review the code`.
  Test counts: `REQ-HAR-001` 17, `REQ-HAR-002` 17,
  `REQ-HAR-003` 29, `REQ-HAR-004` 7, `REQ-HAR-005` 7,
  `REQ-HAR-006` 21, `REQ-HAR-007` 9, `REQ-HAR-008` 35,
  `REQ-HAR-010` 28, `REQ-HAR-011` 7, `REQ-HAR-012` 21. No
  untagged test, no unknown ID, no file outside its tree.
- `pnpm release:preflight` with the four names unset: exit
  `1`, `release:preflight: deploy secrets not connected; no
  tag created`. With placeholder values set: exit `0`.
- Pre-commit hook: `tests/hooks/pre-commit.test.ts` commits in
  a temporary repository with stub commands. No commit was
  made in this repository.
- Each Playwright run clears `test-results/`. `pnpm e2e` ran
  last, so its screenshots are the ones on disk.
- Node printed `Warning: The 'NO_COLOR' env is ignored due to
  the 'FORCE_COLOR' env being set` during Playwright runs.
  It comes from this machine's environment, not the
  repository.
- Link check of the Gate 9 SDD edits (`status.md`,
  `tasks.md`): no broken relative links or anchors.
- GitHub Actions did not run. No pull request is open.

Gate 10 local results on 2026-12-18, after the code review
fix and with `Current phase: Verify`, Node 24.24.0 and pnpm
10.34.10. Node 22 was not available on this machine, so no
check ran on Node 22.

- Exit `0`: `pnpm tokens:check`, `pnpm typecheck` (`tsc`
  clean; `astro check` 0 errors and 0 warnings in both
  apps), `pnpm lint`, `pnpm format:check`,
  `pnpm lint:styles` (no CSS file),
  `pnpm lint:design-values`, `pnpm design:lint`,
  `pnpm design:drift`, `pnpm build`.
- `pnpm test:coverage`: exit `0`. 20 test files, 187 tests
  passed. Coverage over `scripts/**/*.ts`: statements 97.47%
  (848/870), branches 91.41% (543/594), functions 98.66%
  (148/150), lines 97.53% (832/853). Threshold 90% each.
- `pnpm seo:check`: exit `0`. 2 passed: `seo.spec.ts` with no
  failures on both sites, and `crawler.spec.ts`.
- `pnpm e2e`: exit `0`. 5 passed across `desktop-chromium`
  and `iphone-webkit`, with full-page screenshots under
  `test-results/`.
- `pnpm traceability`: exit `0`, phase `Verify`. Test counts:
  `REQ-HAR-001` 17, `REQ-HAR-002` 17, `REQ-HAR-003` 29,
  `REQ-HAR-004` 7, `REQ-HAR-005` 7, `REQ-HAR-006` 21,
  `REQ-HAR-007` 9, `REQ-HAR-008` 35, `REQ-HAR-010` 29,
  `REQ-HAR-011` 7, `REQ-HAR-012` 21.
- Pre-commit hook: run directly on this tree, exit `0`.
  `core.hooksPath` is `.githooks`.
- `git diff d9dbe28 -- SDD/design/` is empty.
- GitHub Actions did not run. No pull request is open.

NEVER record a check as passed that did not run.
