---
status: Draft
---

# Status

File: `SDD/specs/001-harness/status.md`.

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: PRD

No spec, plan, or tasks. Those gates have not started.

## Approvals

| Date | Gate | Owner's words |
| --- | --- | --- |

No approvals.

## Inputs

No owner inputs.

## Findings

### Round 1 (2026-12-03)

Blocker: `SDD/_shared/skills/bootstrap-harness/SKILL.md:17` requires a scaffold with framework and runtime pins, strict type checking, linters, a coverage threshold, and, at `SDD/_shared/skills/bootstrap-harness/SKILL.md:31`, a deploy of `main`. `SDD/project/tech-stack.md:3` allows the harness to install a tool only when that file lists the tool and an exact version, and the runtime, type checker, linter, test runner, coverage threshold, and host are unpinned. `SDD/prd/001-harness/prd.md:43` forbids adding a type checker when the stack names none. `SDD/prd/001-harness/prd.md:223` forbids the agent from writing version pins. `SDD/prd/001-harness/prd.md:226` forbids the agent from connecting the host, and `SDD/_shared/skills/bootstrap-harness/SKILL.md:32` forbids working around that owner-only step. The skill still requires the deploy. The skill does not tell the agent to stop for the open questions at `SDD/prd/001-harness/prd.md:232`.

Blocker: `SDD/prd/001-harness/prd.md:69` (REQ-HRN-011) fails the traceability check when a diff changes a file outside `SDD/` while more than one feature is not `Delivered` and one of those `SDD/specs/<feature>/` directories is absent from the diff. When that directory is present, `SDD/prd/001-harness/prd.md:77` (REQ-HRN-012) fails the check if the feature has a live requirement and no test. `SDD/prd/001-harness/prd.md:60` (REQ-HRN-009) keeps the PRD as the live source until `Delivered`. Feature 002 is not `Delivered`, and its PRD requirements have no tests. `SDD/specs/002-blog/status.md:15` waits to implement the blog until feature 001 is `Delivered`, so a harness implementation diff fails for feature 002 on either branch of REQ-HRN-011. The scenario at `SDD/prd/001-harness/prd.md:162` covers only the single non-`Delivered` feature. This branch changes `AGENTS.md:1`, `CLAUDE.md:1`, and `.github/pull_request_template.md:1` and includes both spec directories, so the same pair of requirements fails both features once the check runs.

Blocker: `SDD/_shared/traceability.md:6` requires every requirement to have a test, and `SDD/_shared/traceability.md:8` forbids opening a pull request until those tests pass. `SDD/_shared/skills/git/SKILL.md:53` tells the agent to follow that file before opening a pull request. `SDD/_shared/skills/bootstrap-harness/SKILL.md:26` says the check fails on an untested requirement and says not to restate traceability. `SDD/prd/001-harness/prd.md:79` (REQ-HRN-013) allows a non-`Delivered` feature to have no test on an `SDD/`-only diff. This branch adds `REQ-HRN-001` through `REQ-HRN-019` and `REQ-BLOG-001` through `REQ-BLOG-005` with no tests. The git rule and the PRD disagree.

Should-fix: Acceptance scenarios omit branches the requirement text requires. `SDD/prd/001-harness/prd.md:108` covers only a missing type checker, while `SDD/prd/001-harness/prd.md:43` also requires enabling strict checking when one is named. `SDD/prd/001-harness/prd.md:132` covers only a missing end-to-end runner, while `SDD/prd/001-harness/prd.md:52` also requires running the runner the stack names. `SDD/prd/001-harness/prd.md:201` covers only a missing documentation generator, while `SDD/prd/001-harness/prd.md:92` also requires running one when named. `SDD/prd/001-harness/prd.md:150` covers only a feature that is not `Delivered`, while `SDD/prd/001-harness/prd.md:62` also requires the spec to be the only live source after `Delivered`. `SDD/prd/001-harness/prd.md:156` covers only an unknown test ID, while `SDD/prd/001-harness/prd.md:66` also requires dropping a superseded spec from the live set.

Should-fix: `SDD/prd/001-harness/prd.md:66` drops a superseded spec from the live set as soon as a PRD lists it. The next sentence drops that spec when the superseding feature is `Delivered`. A PRD that is not `Delivered` and has a non-empty `supersedes` list matches both sentences and has two outcomes.

Should-fix: `SDD/_shared/skills/bootstrap-harness/SKILL.md:25` requires integration tests. `SDD/prd/001-harness/prd.md:52` requires end-to-end checks and forbids adding a runner the stack does not name. `SDD/_shared/traceability.md:4` requires a Playwright tag. `SDD/project/tech-stack.md:40` leaves the end-to-end runner unpinned and says the Playwright sentence is not a pin.

Should-fix: `SDD/_shared/templates/status.md:11` has no Findings section and no verdict. `SDD/_shared/skills/review/SKILL.md:23` requires both in the feature status file, and `SDD/_shared/skills/git/SKILL.md:50` requires the verdict to be `Pass` before a pull request. `SDD/_shared/templates/prd.md:16` stops at Changes. `SDD/_shared/requirements-format.md:22` requires a Given/When/Then scenario per requirement, and `SDD/_shared/requirements-format.md:32` requires an Open questions section. Both PRDs added Acceptance and Open questions outside the template.

Nit: `SDD/prd/001-harness/prd.md:60` uses BEFORE and AFTER. `SDD/_shared/requirements-format.md:14` allows ubiquitous, WHEN, WHILE, and IF/THEN forms.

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
