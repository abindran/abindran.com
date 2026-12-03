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

### Round 2 (2026-12-03)

Blocker: `SDD/_shared/skills/bootstrap-harness/SKILL.md:39` requires a build of the static output named in the stack. `SDD/project/tech-stack.md:21` names a static site, and `SDD/project/tech-stack.md:58` leaves the build command unpinned. `SDD/prd/001-harness/prd.md:113` (REQ-HRN-019) requires that build only when the stack names a build command, and otherwise forbids inventing one. `SDD/_shared/skills/bootstrap-harness/SKILL.md:16` stops a step when its exact version is absent. A build command is not a version, so that stop rule leaves step 10 in force. The skill and REQ-HRN-019 assign different actions for this stack.

Blocker: `SDD/prd/001-harness/prd.md:86` (REQ-HRN-011) fails the traceability check when a diff changes a file outside `SDD/` while more than one feature is `Approved` and not `Delivered` and one of those spec directories is absent. When those directories are present, `SDD/prd/001-harness/prd.md:83` checks each such `Approved` feature, and `SDD/prd/001-harness/prd.md:91` (REQ-HRN-012) fails a checked feature that has a live requirement and no test. `SDD/prd/001-harness/prd.md:70` (REQ-HRN-009) makes the PRD the live source while `status` is `Approved`. `SDD/prd/002-blog/prd.md:35` allows that PRD to be approved before feature 001 is `Delivered` and withholds blog implementation until feature 001 is `Delivered`. In that window the harness implementation fails on feature 002, and feature 002 cannot add the missing tests until feature 001 is already `Delivered`.

Should-fix: `SDD/prd/001-harness/prd.md:51` (REQ-HRN-004) requires commit-time checks when the stack names lint and format checks, and the next sentence applies when it names none. `SDD/prd/001-harness/prd.md:55` (REQ-HRN-005) requires unit tests when the stack names unit tests and a coverage threshold, and the next sentence applies when it names neither. A stack that names one side of either pair matches no sentence.

Should-fix: `SDD/prd/001-harness/prd.md:51` (REQ-HRN-004) runs lint and format when a commit is created and the stack names those checks. `SDD/_shared/skills/bootstrap-harness/SKILL.md:25` adds the hook only when the stack names a pre-commit hook. `SDD/project/tech-stack.md:44` has a Lint section and no pre-commit entry, so a later lint pin still does not make the skill run those checks at commit time.

Should-fix: `SDD/prd/001-harness/prd.md:83` requires the check to include every `Delivered` feature and every `Approved` feature whose spec directory is in the diff. The qualifier sits on the second group only. A reader can also attach it to `Delivered` features. `SDD/prd/001-harness/prd.md:84` gives the absent-directory rule for a single `Approved` feature and leaves `Delivered` features unqualified.

Should-fix: Acceptance scenarios omit branches the requirement text requires. `SDD/prd/001-harness/prd.md:225` covers a diff where every feature is `Draft`, and `SDD/prd/001-harness/prd.md:230` covers exactly one `Approved` feature. `SDD/prd/001-harness/prd.md:83` also requires checking every `Delivered` feature, and `SDD/prd/001-harness/prd.md:86` requires a failure when more than one `Approved` feature is missing its spec directory from the diff. `SDD/prd/001-harness/prd.md:258` covers a feature that is not `Delivered` and has no spec. `SDD/prd/001-harness/prd.md:101` also requires a failure when a `Delivered` feature has no spec.

Should-fix: `SDD/_shared/templates/spec.md:2` carries `status`. `SDD/_shared/workflow.md:75` sets `status` to `Delivered` in the same step that updates the spec. `SDD/prd/001-harness/prd.md:65` (REQ-HRN-008) compares the feature status file with the PRD only. The spec front matter can differ from both and the check still passes.

Nit: `SDD/_shared/requirements-format.md:30` lists Requirements, Out of scope, and Open questions for a requirements document. `SDD/_shared/templates/spec.md:11` uses those headings. `SDD/_shared/templates/prd.md:16` uses Changes, and `SDD/_shared/workflow.md:66` keeps proposed behavior in that Changes section. The format doc does not say the section list is for the spec.

Nit: Round 1 in this file cites lines whose current text is the revised rule. `SDD/_shared/skills/bootstrap-harness/SKILL.md:17` is the stop rule. `SDD/prd/001-harness/prd.md:82` is REQ-HRN-011. `SDD/_shared/traceability.md:4` is the `@REQ-...` tag on an end-to-end test.

Verdict: Changes needed

### Round 3 (2026-12-03)

Should-fix: `SDD/prd/001-harness/prd.md:78` (REQ-HRN-009) treats a `Delivered` feature's spec as its only live source. `SDD/prd/001-harness/prd.md:83` (REQ-HRN-010) withdraws that spec when another `Delivered` feature's PRD `supersedes` it. The same spec is live under one sentence and withdrawn under the other. `SDD/prd/001-harness/prd.md:83` withdraws the spec only. `SDD/prd/001-harness/prd.md:76` keeps an `Approved` feature's PRD live after the superseding feature is `Delivered`. `SDD/_shared/workflow.md:84` says the new PRD replaces the listed path. `SDD/prd/001-harness/prd.md:81` fails a test whose ID is no longer in a live source, and no requirement retires the tests of the replaced spec.

Should-fix: `SDD/prd/001-harness/prd.md:58` (REQ-HRN-005) enforces a coverage threshold whenever the stack names one. `SDD/prd/001-harness/prd.md:60` forbids inventing unit tests when the stack names none. A stack that names a threshold and no unit tests matches both sentences. `SDD/_shared/skills/bootstrap-harness/SKILL.md:31` enforces a threshold only together with unit tests. The scenario at `SDD/prd/001-harness/prd.md:181` covers a stack with no unit tests and has no threshold-only case.

Should-fix: `SDD/project/tech-stack.md:45` records a linter and `SDD/project/tech-stack.md:46` records a formatter. `SDD/prd/001-harness/prd.md:52` (REQ-HRN-004) and `SDD/_shared/skills/bootstrap-harness/SKILL.md:27` run commit-time checks when the stack names a lint check or a format check. A pinned linter or formatter does not use those names, so the commit-time rule stays inactive. `SDD/_shared/skills/bootstrap-harness/SKILL.md:24` adds a linter when one is named, and no `REQ-HRN` ID requires adding it. `SDD/project/tech-stack.md:38` records a unit test runner, while `SDD/prd/001-harness/prd.md:57` (REQ-HRN-005) keys off unit tests. `SDD/project/tech-stack.md:53` records a CI provider, while `SDD/prd/001-harness/prd.md:119` (REQ-HRN-018) and `SDD/_shared/skills/bootstrap-harness/SKILL.md:41` key off checks.

Should-fix: `SDD/_shared/skills/bootstrap-harness/SKILL.md:20` requires a lockfile and frozen installs when the framework and runtime pins exist. `SDD/prd/001-harness/prd.md:41` (REQ-HRN-001) commits a lockfile only when an install command is listed, and `SDD/prd/001-harness/prd.md:43` forbids inventing that command. `SDD/_shared/skills/bootstrap-harness/SKILL.md:17` stops a step when a command it needs is absent. Step 1 requires frozen installs and does not name the install command, so the preamble and step 1 can diverge, and both can diverge from REQ-HRN-001. `SDD/project/tech-stack.md:56` leaves the install command unpinned.

Should-fix: `SDD/_shared/workflow.md:23` names `Ready` and `Approved` and does not say which gate sets either value. `SDD/_shared/workflow.md:20` has three owner approvals: the PRD, the spec, and the plan. `SDD/prd/001-harness/prd.md:76` (REQ-HRN-009) changes the live source at `Approved`. `SDD/_shared/workflow.md:74` sets `status` to `Delivered` while updating the spec, and does not say to update the PRD front matter and the feature status file. `SDD/prd/001-harness/prd.md:69` (REQ-HRN-008) compares those two files. `SDD/prd/001-harness/prd.md:78` uses the spec as the live source only after the feature status is `Delivered`.

Should-fix: `SDD/prd/001-harness/prd.md:122` (REQ-HRN-019) builds when the stack names a build command and forbids inventing one when it does not. `SDD/prd/002-blog/prd.md:42` (REQ-BLOG-001) builds when the stack pins an Astro version and forbids the build when it does not. `SDD/project/tech-stack.md:22` and `SDD/project/tech-stack.md:55` are independent. Pinning either line alone makes the two requirements require different actions.

Should-fix: `SDD/_shared/skills/bootstrap-harness/SKILL.md:48` lists repository merge settings, host connection, and secrets as the owner-only steps. `SDD/prd/001-harness/prd.md:344` also forbids writing version pins, and `SDD/prd/001-harness/prd.md:349` forbids Namecheap DNS. Step 11 is the list copied into the pull request.

Should-fix: `SDD/prd/002-blog/prd.md:36` says that PRD stays `Draft` or `Ready` until feature 001 is `Delivered`. The sentence is a non-goal, so it has no REQ ID and no acceptance scenario. `SDD/AI_ROOT.md:13` places gates only in the workflow, and `SDD/_shared/workflow.md:26` still allows `Ready` to `Approved` with no dependency on feature 001. After an early approval, `SDD/prd/001-harness/prd.md:76` treats `REQ-BLOG-001` through `REQ-BLOG-005` as live on a harness diff.

Nit: Round 2 cites lines that now hold a different sentence. `SDD/_shared/skills/bootstrap-harness/SKILL.md:39` is the documentation-generator step. `SDD/prd/001-harness/prd.md:55` is inside REQ-HRN-004. `SDD/prd/001-harness/prd.md:86` is inside REQ-HRN-010. `SDD/project/tech-stack.md:58` is the domain.

Nit: `SDD/_shared/requirements-format.md:30` lists Requirements, Out of scope, and Open questions for a requirements document. `SDD/_shared/templates/prd.md:16` uses Changes, and `SDD/_shared/workflow.md:81` keeps proposed behavior there.

Verdict: Changes needed

### Round 4 (2026-12-03)

Should-fix: `SDD/prd/001-harness/prd.md:78` (REQ-HRN-009) keeps an `Approved` feature's PRD as its live source, and `SDD/prd/001-harness/prd.md:80` keeps a `Delivered` feature's spec as its live source. `SDD/prd/001-harness/prd.md:84` (REQ-HRN-010) withdraws that other feature's PRD and its spec when a `Delivered` feature's PRD `supersedes` it. One source is live under REQ-HRN-009 and withdrawn under REQ-HRN-010. The scenario at `SDD/prd/001-harness/prd.md:243` states the withdrawn outcome and does not give the other feature's `status`. `SDD/_shared/workflow.md:90` requires that supersession for a change to shipped behavior.

Should-fix: `SDD/project/tech-stack.md:3` installs or runs a tool only when that file lists the tool and an exact version. `SDD/prd/001-harness/prd.md:126` (REQ-HRN-020) does not scaffold a step when the tool, exact version, or command it needs is absent. `SDD/prd/001-harness/prd.md:45` (REQ-HRN-002), `SDD/prd/001-harness/prd.md:51` (REQ-HRN-004), `SDD/prd/001-harness/prd.md:58` (REQ-HRN-005), `SDD/prd/001-harness/prd.md:65` (REQ-HRN-006), `SDD/prd/001-harness/prd.md:116` (REQ-HRN-017), and `SDD/prd/001-harness/prd.md:119` (REQ-HRN-018) start when the stack names the tool or check and include no version clause. A named type checker, lint check, test tool, end-to-end runner, or documentation generator with no version matches a start rule and the stop rule. `SDD/_shared/skills/bootstrap-harness/SKILL.md:17` stops the step. `SDD/_shared/skills/bootstrap-harness/SKILL.md:24` and the later tool steps still start when the stack names the tool. `SDD/prd/002-blog/prd.md:46` (REQ-BLOG-003) already requires a pinned version.

Should-fix: `SDD/prd/001-harness/prd.md:41` (REQ-HRN-001) commits a lockfile when the stack lists an install command. `SDD/_shared/skills/bootstrap-harness/SKILL.md:20` scaffolds, including that lockfile, only when the framework pins, the runtime pins, and the install command are all listed. `SDD/prd/001-harness/prd.md:126` (REQ-HRN-020) does not scaffold a step whose version is absent. A stack that lists an install command and no framework pin commits a lockfile under REQ-HRN-001 and does not scaffold under step 1 and REQ-HRN-020. `SDD/project/tech-stack.md:22` and `SDD/project/tech-stack.md:57` are the two lines.

Should-fix: `SDD/prd/001-harness/prd.md:65` (REQ-HRN-006) runs integration tests or an end-to-end runner when the stack names either. `SDD/prd/001-harness/prd.md:67` forbids adding a runner only when the stack names neither. A stack that names integration tests and no end-to-end runner has no sentence that forbids adding that runner. A stack that names only an end-to-end runner has no sentence that forbids inventing integration tests. `SDD/_shared/skills/bootstrap-harness/SKILL.md:37` uses the same pair. `SDD/prd/001-harness/prd.md:55` already gives lint and format separate forbid sentences.

Should-fix: `SDD/_shared/workflow.md:25` allows `Draft` to move to `Ready`, and `SDD/_shared/workflow.md:26` allows `Approved` only from `Ready`. No step sets `Ready`. `SDD/_shared/workflow.md:29` sets the PRD and the feature status file to `Approved` when the PRD is approved, which is not a listed transition from `Draft`. `SDD/_shared/templates/spec.md:2` starts a spec at `Draft`. `SDD/_shared/workflow.md:80` sets that spec to `Delivered`, and `Draft` to `Delivered` is not a listed transition. `SDD/_shared/templates/plan.md:2` has `status`. `SDD/_shared/workflow.md:20` has the owner approve the plan, and no step writes the plan `status`.

Should-fix: `SDD/prd/001-harness/prd.md:123` (REQ-HRN-019) builds static files when the stack names a build command. `SDD/_shared/skills/bootstrap-harness/SKILL.md:47` does the same. `SDD/prd/002-blog/prd.md:41` (REQ-BLOG-001) forbids the site build when the Astro version is missing, including when the build command is named. `SDD/project/tech-stack.md:22` and `SDD/project/tech-stack.md:56` are separate lines. Pinning the build command alone makes one requirement build and the other forbid the build. After feature 001 is `Delivered`, `SDD/prd/002-blog/prd.md:58` (REQ-BLOG-006) allows feature 002 to become `Approved`, and both requirements are then live.

Should-fix: `SDD/_shared/traceability.md:10` leaves a pull request that implements no requirement unfailed for a missing test. `SDD/prd/001-harness/prd.md:94` (REQ-HRN-011) checks the single `Approved` feature when a diff changes a file outside `SDD/`, including when its spec directory is absent. `SDD/prd/001-harness/prd.md:101` (REQ-HRN-012) fails that feature when a live requirement has no test. A change to `AGENTS.md` while feature 001 is `Approved` and untested fails the PRD check. Traceability leaves that pull request unfailed. `SDD/_shared/skills/bootstrap-harness/SKILL.md:41` says to follow traceability and not restate it.

Should-fix: `SDD/prd/001-harness/prd.md:103` (REQ-HRN-013) checks a feature on an `SDD/`-only diff when that feature is `Delivered`. The scenario at `SDD/prd/001-harness/prd.md:281` covers a feature that is not `Delivered`. A `Delivered` feature with a live requirement and no test has no scenario, so the failure at `SDD/prd/001-harness/prd.md:101` is not exercised for that diff.

Nit: `SDD/_shared/skills/bootstrap-harness/SKILL.md:51` lists repository merge settings, host connection, and secrets as the pull-request owner-only steps. `SDD/prd/001-harness/prd.md:349` also forbids writing version pins, and `SDD/prd/001-harness/prd.md:354` forbids Namecheap DNS. `SDD/_shared/skills/bootstrap-harness/SKILL.md:53` says not to work around further PRD steps and does not say to list them.

Nit: `SDD/project/constitution.md:3` requires the same inputs to produce the same bytes. No `REQ-HRN` ID states that. `SDD/_shared/skills/bootstrap-harness/SKILL.md:47` builds static output and does not require those bytes to be stable.

Nit: `SDD/prd/001-harness/prd.md:360` asks which CI provider to pin. `SDD/project/tech-stack.md:54` and `SDD/prd/001-harness/prd.md:119` (REQ-HRN-018) say CI checks. The same question asks for a documentation generator, and `SDD/project/tech-stack.md:26` has no line for one.

Nit: Round 3 cites lines that now hold a different sentence. `SDD/_shared/skills/bootstrap-harness/SKILL.md:31` is the format-check forbid sentence. `SDD/_shared/skills/bootstrap-harness/SKILL.md:41` is the traceability step. `SDD/_shared/workflow.md:74` is Verify. `SDD/_shared/workflow.md:84` is the shipped-behavior rule. `SDD/prd/001-harness/prd.md:69` is REQ-HRN-007. `SDD/prd/001-harness/prd.md:344` is the REQ-HRN-020 scenario. `SDD/project/tech-stack.md:55` is the host. `SDD/prd/002-blog/prd.md:36` is blank.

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
