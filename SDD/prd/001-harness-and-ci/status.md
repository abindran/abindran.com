---
status: Draft
---

# Status

File: `SDD/prd/001-harness-and-ci/status.md`.

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: Review the plan

The [PRD](prd.md) is `Approved`. The [spec](spec.md) is
`Approved`. The [plan](plan.md) is `Draft`. It moves to
`Ready` when a fresh-context review says Pass, or the owner
decides, and it goes to the owner for Gate 6.

## Approvals

| Date | Gate | Owner's words |
| --- | --- | --- |
| 2026-12-18 | PRD | "Approved 001 PRD." |
| 2026-12-18 | Spec | "Approve 001 spec" |

The full PRD approval message was "Approved 001 PRD. - use
Claude code opus model if needed". The full spec approval
message was "Approve 001 spec". It approved commit `9dce0f5`
with the Gate 4 defaults shown to the owner: OQ-1 to OQ-5,
the `trailingSlash: 'always'` URL form, the wording of
REQ-HAR-011 and REQ-HAR-012, placeholder home page titles
and descriptions, Draft specs kept in `SDD/prd/` until
Deliver, and the no-comments code rule. The plan is not
approved.

### Spec edits after the Gate 4 approval

The owner approved commit `9dce0f5`. The owner has not seen
the edits below. They are listed for the owner to
acknowledge or reject at Gate 6. None of them is an owner
approval.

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

Verdict: Changes needed. The Gate 6 fresh-context review of
the [plan](plan.md) at commit `bb2b0eb` found 1 Blocker. The
verdict stays Changes needed until a fresh review of the
revision says Pass, or the owner decides. The author does
not review this revision. Follow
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
  Should-fix, 10 Nits. The verdict stays Changes needed
  until a fresh review of the revision says Pass, or the
  owner decides.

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

### Open owner-confirmation items

Settled by the owner on 2026-12-18 with "Approve 001 spec":
first review finding 9, second review findings 5 and 6, and
OQ-1 to OQ-5. See the [spec](spec.md#open-questions).

Still open. These were not in the Gate 4 defaults shown to
the owner, so the approval does not settle them. The
[plan](plan.md) follows the spec text, or the spec's
proposal, as a working default that is not owner-confirmed.
None of them blocks the plan. OQ-6 blocks phase A7, and
`prettier-plugin-astro` blocks the A1 Prettier setup.

- OQ-6. How the release treats a first-parent subject with
  no `[TYPE]` prefix. Spec proposal: map it to `none` and
  list it in the job summary. MUST be settled before the
  release script is written, because `main` already has
  such a subject. A7 does not start until then.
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
- OQ-1. `prettier-plugin-astro` is a proposal, because
  Prettier needs it to format `.astro` files. The default
  shown to the owner named Prettier without it. Pending
  owner confirmation at Gate 6. Not approved.
- The spec edits made after the Gate 4 approval, listed
  above. Pending owner acknowledgement at Gate 6.
- The plan, at Gate 6: "Approved 001 Plan".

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
and 6 infos on 2026-12-18, at Gate 4 and again with the
Gate 5 plan. The local link check of the changed files
(`spec.md`, `status.md`, `plan.md`, `tech-stack.md`) reported
no broken relative links or anchors with the Gate 5 plan and
again with the Gate 6 revision. No code exists yet, so the
code checks did not run. The Gate 6 review of `bb2b0eb` is
recorded under Review. The revision has not been reviewed.

NEVER record a check as passed that did not run.
