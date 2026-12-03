---
status: Draft
---

# Status

File: `SDD/specs/002-blog/status.md`.

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: PRD

No spec, plan, or tasks. Those gates have not started. This PRD's
`status` MUST stay `Draft` or `Ready` until feature 001 is
`Delivered`. Implementation waits until that approval.

## Approvals

| Date | Gate | Owner's words |
| --- | --- | --- |

No approvals.

## Inputs

| Date | Owner's words |
| --- | --- |
| 2026-12-03 | "This repo (abindran/abindran.com, currently only a README on main) will hold a simple personal blog built with Astro, served at the owner's domain abindran.com (registered at Namecheap)." |
| 2026-12-03 | "a simple, fast, static Astro blog for one author (Shankaranaarayanan / GitHub abindran, a web developer working with React, Ember and Java), posts in Markdown/MDX, deployed to abindran.com" |

## Findings

### Round 1 (2026-12-03)

Should-fix: `SDD/prd/002-blog/prd.md:37` (REQ-BLOG-001) requires a static site built with Astro at the pinned version. The scenario at `SDD/prd/002-blog/prd.md:50` accepts any static output. A build that does not use Astro meets the scenario.

Should-fix: `SDD/prd/002-blog/prd.md:39` (REQ-BLOG-002) and the scenario at `SDD/prd/002-blog/prd.md:56` require a reader to find that the only author is Shankaranaarayanan. No requirement states where that name is shown. `SDD/prd/002-blog/prd.md:91` leaves the About page undecided, including neither an About page nor a portfolio page.

Nit: `SDD/prd/002-blog/prd.md:11` calls the blog fast. Goals, non-goals, and requirements state no speed outcome.

Nit: `SDD/prd/002-blog/prd.md:31` places tests in the same non-goal as tool pins, lint, and CI. Feature 001 owns the runner. Each `REQ-BLOG` ID still needs its own test under `SDD/_shared/traceability.md:6`.

Verdict: Changes needed

### Round 2 (2026-12-03)

Blocker: `SDD/prd/002-blog/prd.md:35` allows this PRD to be approved before feature 001 is `Delivered` and forbids implementing the blog until feature 001 is `Delivered`. After that approval, `SDD/prd/001-harness/prd.md:70` treats `REQ-BLOG-001` through `REQ-BLOG-005` as live. A harness diff that changes a file outside `SDD/` then fails `SDD/prd/001-harness/prd.md:86` when `SDD/specs/002-blog/` is absent, and fails `SDD/prd/001-harness/prd.md:91` when that directory is present and those live requirements have no tests. Those tests wait until feature 001 is `Delivered`.

Should-fix: `SDD/prd/002-blog/prd.md:40` (REQ-BLOG-001) requires a static site built with Astro at the version pinned in the tech stack. `SDD/project/tech-stack.md:22` leaves that version unpinned. The scenario at `SDD/prd/002-blog/prd.md:55` assumes the pin is present. `SDD/prd/001-harness/prd.md:116` (REQ-HRN-020) forbids inventing the pin. The open questions in this PRD do not ask which Astro version to pin.

Should-fix: `SDD/prd/002-blog/prd.md:44` (REQ-BLOG-003) requires rendering a post written in Markdown or MDX. The scenario at `SDD/prd/002-blog/prd.md:69` is one Given for both formats, so a Markdown-only build satisfies it. `SDD/project/tech-stack.md:77` lists Markdown and MDX.

Nit: `SDD/prd/002-blog/prd.md:46` (REQ-BLOG-004) covers each published post. `SDD/project/glossary.md:8` defines a post as writing stored as Markdown or MDX. This PRD states no rule for a stored post that is unpublished, while `SDD/prd/002-blog/prd.md:44` gives every stored post a page.

Nit: Round 1 in this file cites `SDD/prd/002-blog/prd.md:37`, `SDD/prd/002-blog/prd.md:50`, and `SDD/prd/002-blog/prd.md:11` for wording this PRD no longer uses. The current Astro scenario is `SDD/prd/002-blog/prd.md:55`. The current author rule is `SDD/prd/002-blog/prd.md:42`.

Verdict: Changes needed

## Validation

Each check is one of `local`, `CI`, `unavailable`, or `not applicable`.

| Check | Record |
| --- | --- |
| Lint | unavailable |
| Unit tests | not applicable |
| End-to-end tests | not applicable |
| Traceability check | unavailable |
| Build | not applicable |
| Relative link check | local |

NEVER record a check as passed that did not run.
