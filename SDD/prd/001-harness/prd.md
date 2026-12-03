---
status: Draft
supersedes: []
---

# PRD: Harness

## Problem

This repository cannot build, lint, test, or publish a site. No
application feature is implemented until this harness exists.
[Bootstrap the harness](../../_shared/skills/bootstrap-harness/SKILL.md)
makes that harness feature 001.

## Users

- The owner, who reviews pull requests and connects the host.
- The agent, who uses the harness for later features.

## Goals

- Install and run only tools pinned in
  [the tech stack](../../project/tech-stack.md).
- Fail lint, tests, the traceability check, and CI on the conditions
  below.
- Produce a static build the owner can publish from the host named in
  the tech stack, once that host is pinned.

## Non-goals

- Blog pages, posts, tags, feeds, or visual design. Those belong to
  `SDD/prd/002-blog/prd.md`.
- Pinning a tool or version in this PRD. Pins live only in the tech
  stack.
- Choosing the production host. That question lives in the blog PRD.

## Changes

- `REQ-HRN-001` added. WHEN `SDD/project/tech-stack.md` lists a
  framework version, a runtime version, and an install command, the
  system shall scaffold the app with those pins, commit a lockfile,
  and use a frozen install. WHEN CI installs dependencies, the system
  shall not change that lockfile. IF any of those three
  is absent, THEN the system shall not scaffold and shall not invent
  the missing pin.
- `REQ-HRN-002` added. WHEN `SDD/project/tech-stack.md` lists a
  type-checker version, the system shall enable the strict type
  checking it names. IF that version is absent, THEN the system
  shall not add a type checker.
- `REQ-HRN-003` added. WHEN lint or format runs, the system shall
  fail on any warning.
- `REQ-HRN-004` added. WHEN `SDD/project/tech-stack.md` lists a
  lint-check version, the system shall add that check and, WHEN a
  commit is created, shall run it. WHEN that file lists a
  format-check version, the system shall add that check and, WHEN a
  commit is created, shall run it. IF a version is absent, THEN the
  system shall not invent that check.
- `REQ-HRN-005` added. WHEN `SDD/project/tech-stack.md` lists a
  unit-test version and a coverage threshold value, the system shall
  add those tests, run them, and enforce that value. WHEN it lists a
  unit-test version and the coverage threshold line has no value, the
  system shall add those tests, run them, and shall not invent a
  value. IF the unit-test
  version is absent, THEN the system shall not invent tests and
  shall not enforce a threshold.
- `REQ-HRN-006` added. WHEN `SDD/project/tech-stack.md` lists an
  integration-test version, the system shall add those tests and run
  them. IF that version is absent, THEN the system shall not invent
  them. WHEN that file lists an end-to-end runner version, the
  system shall add that runner and run it. IF that version is
  absent, THEN the system shall not invent a runner.
- `REQ-HRN-007` added. The system shall run a traceability check that
  reads every feature PRD under `SDD/prd/`. WHEN a feature is
  `Delivered`, the system shall also read that feature's spec.
- `REQ-HRN-008` added. The system shall fail the traceability check
  WHEN a feature status file's `status` differs from that feature
  PRD's `status`. WHEN a feature is `Delivered`, the system shall
  fail the traceability check IF its spec's `status` is not
  `Delivered`.
- `REQ-HRN-009` added. WHILE a feature `status` is `Draft` or
  `Ready`, the system shall not treat that feature's requirement IDs
  as live. WHILE a feature `status` is `Approved`, the system shall
  treat that feature's PRD as the live source of that feature's
  requirement IDs, unless `REQ-HRN-010` has removed that feature
  from the live set. WHILE a feature `status` is `Delivered`, the
  system shall treat that feature's spec as the live source of that
  feature's requirement IDs, unless `REQ-HRN-010` has removed that
  feature from the live set. Another feature may have its own live
  source at the same time.
- `REQ-HRN-010` added. WHEN a test names an ID that no live source
  lists, the system shall fail the traceability check. WHEN a
  `Delivered` feature's PRD `supersedes` another PRD, the system
  shall not treat that other feature's PRD or its spec as a live
  source. WHILE the superseding feature is not `Delivered`, the
  system shall not apply that supersession.
- `REQ-HRN-011` added. WHEN a diff changes a file outside `SDD/`,
  the system shall check every `Delivered` feature, whether or not
  its spec directory is in the diff. The system shall check an
  `Approved` feature that is not `Delivered` WHEN its
  `SDD/specs/<feature>/` is in the diff. IF exactly one feature is
  `Approved` and not `Delivered`, THEN the system shall check it
  even when its spec directory is not in the diff. IF more than one
  feature is `Approved` and not `Delivered` and one of those spec
  directories is not in the diff, THEN the system shall fail the
  check for each feature whose spec directory is absent, and shall
  still check each feature whose spec directory is in the diff. The system shall not check a `Draft`
  or `Ready` feature on that diff, and it shall not fail one for a
  missing test. These rules apply only WHEN the diff changes a file
  outside `SDD/`.
- `REQ-HRN-012` added. WHEN a checked feature has a live requirement
  and no test carries that requirement's ID, the system shall fail
  the traceability check. WHEN a test does not carry a requirement
  ID, the system shall fail the traceability check.
- `REQ-HRN-013` added. WHEN a diff changes only files under `SDD/`,
  the system shall check a feature only WHEN that feature is
  `Delivered`. A feature that is not `Delivered` shall not fail that
  diff for a missing test.
- `REQ-HRN-014` added. The system shall fail the traceability check
  IF `SDD/_shared/traceability.md`, `SDD/AI_ROOT.md`, or
  `SDD/project/tech-stack.md` is missing, OR IF a feature PRD or its
  `SDD/specs/<feature>/status.md` is missing.
- `REQ-HRN-015` added. The system shall fail the traceability check
  WHEN a `Delivered` feature has no spec. The system shall not fail
  WHEN a feature that is not `Delivered` has no spec.
- `REQ-HRN-016` added. The system shall not fail the traceability
  check because an ADR is missing.
- `REQ-HRN-017` added. WHEN `SDD/project/tech-stack.md` lists a
  documentation-generator version, the system shall add it and run
  it. IF that version is absent, THEN the system shall not add one.
- `REQ-HRN-018` added. WHEN a pull request is opened and
  `SDD/project/tech-stack.md` lists CI check commands, the system
  shall run those commands. IF those commands are absent, THEN the
  system shall not invent a CI workflow.
- `REQ-HRN-019` added. WHEN `SDD/project/tech-stack.md` lists a build
  command, the system shall build static files with that command. IF
  that command would invoke a tool whose exact version is not listed
  there, THEN the system shall not run that command. IF that command
  is absent, THEN the system shall not invent one.
- `REQ-HRN-020` added. IF a harness step needs a tool version or a
  command and `SDD/project/tech-stack.md` does not list that version
  or command, THEN the system shall not run that step and shall not
  invent a pin. The traceability check and the owner-only list do
  not need a tool version or a command, and the system shall still
  perform them.

## Acceptance

### REQ-HRN-001

- Given a framework version, a runtime version, and an install
  command in the tech stack
- When the harness step runs and CI installs dependencies
- Then the app is scaffolded with those pins, a lockfile is
  committed, CI installs from that lockfile without changing it,
  and the install is frozen

- Given any one of the framework version, the runtime version, or the
  install command is absent
- When the harness step runs
- Then the app is not scaffolded and the missing pin is not invented

### REQ-HRN-002

- Given no type-checker version is listed
- When the harness step runs
- Then no type checker is added

- Given a type-checker version is listed
- When the harness step runs
- Then that strict type checking is enabled

### REQ-HRN-003

- Given a lint or format warning
- When that check runs
- Then the check fails

### REQ-HRN-004

- Given a lint-check version is listed and no format-check version
  is listed
- When a commit is created
- Then the lint check runs and no format check is invented

- Given a format-check version is listed and no lint-check version
  is listed
- When a commit is created
- Then the format check runs and no lint check is invented

- Given no lint-check version is listed and no format-check version
  is listed
- When a commit is created
- Then no lint check is invented and no format check is invented

### REQ-HRN-005

- Given a unit-test version and a coverage threshold value are listed
- When the harness adds and runs unit tests
- Then a run below that value fails

- Given a unit-test version is listed and no coverage threshold is
  listed
- When unit tests run
- Then the tests run and no threshold is invented

- Given no unit-test version is listed
- When the harness step runs
- Then no unit tests are invented and no coverage threshold is
  enforced

### REQ-HRN-006

- Given no integration-test version and no end-to-end runner version
  in the tech stack
- When the harness step runs
- Then no integration tests are invented and no runner is invented

- Given an end-to-end runner version is listed
- When the harness adds and runs that runner
- Then it uses that runner

- Given an integration-test version is listed
- When the harness adds and runs those tests
- Then those tests run

### REQ-HRN-007

- Given feature PRDs under `SDD/prd/`
- When the traceability check runs
- Then it reads each of those PRDs

- Given a `Delivered` feature with a spec
- When the traceability check runs
- Then it reads that spec

### REQ-HRN-008

- Given a feature whose status file `status` differs from its PRD
- When the traceability check runs
- Then the check fails

- Given a `Delivered` feature whose spec `status` is not `Delivered`
- When the traceability check runs
- Then the check fails

### REQ-HRN-009

- Given a feature whose `status` is `Draft`
- When the traceability check decides which IDs are live
- Then that feature's requirement IDs are not live

- Given a feature whose `status` is `Ready`
- When the traceability check decides which IDs are live
- Then that feature's requirement IDs are not live

- Given a feature whose `status` is `Approved` and `REQ-HRN-010` has
  not removed it
- When the traceability check decides which IDs are live
- Then that feature's PRD is the live source of that feature's IDs

- Given an `Approved` feature that `REQ-HRN-010` has removed from the
  live set
- When the traceability check decides which IDs are live
- Then that feature's PRD is not a live source

- Given a feature whose `status` is `Delivered` and `REQ-HRN-010`
  has not removed it
- When the traceability check decides which IDs are live
- Then that feature's spec is the live source of that feature's IDs

- Given a `Delivered` feature that `REQ-HRN-010` has removed from the
  live set
- When the traceability check decides which IDs are live
- Then that feature's spec is not a live source

### REQ-HRN-010

- Given a test that names an ID no live source lists
- When the traceability check runs
- Then the check fails

- Given a `Delivered` feature whose spec is live, and another feature
  whose PRD `supersedes` it and whose `status` is not `Delivered`
- When the traceability check decides which IDs are live
- Then that supersession is not applied and the first spec stays a
  live source

- Given a `Delivered` feature whose PRD `supersedes` another PRD
- When the traceability check decides which IDs are live
- Then that other feature's PRD is not a live source and its spec is
  not a live source

### REQ-HRN-011

- Given a diff that changes a file outside `SDD/` and every feature
  is `Draft` or `Ready`
- When the traceability check runs
- Then a `Draft` or `Ready` feature is not checked and does not fail
  for a missing test

- Given a diff that changes a file outside `SDD/` and a `Delivered`
  feature whose spec directory is absent from the diff
- When the traceability check runs
- Then that `Delivered` feature is checked

- Given a diff that changes a file outside `SDD/` and exactly one
  feature that is `Approved` and not `Delivered`
- When the traceability check runs
- Then that feature is checked even if its spec directory is absent
  from the diff

- Given a diff that changes a file outside `SDD/` and two features
  that are `Approved` and not `Delivered`, one of whose spec
  directories is absent from the diff
- When the traceability check runs
- Then the check fails for the feature whose spec directory is
  absent, and the feature whose spec directory is in the diff is
  checked

### REQ-HRN-012

- Given a checked feature with a live requirement and no test that
  carries that requirement's ID
- When the traceability check runs
- Then the check fails

- Given a test that does not carry a requirement ID
- When the traceability check runs
- Then the check fails

### REQ-HRN-013

- Given a diff that changes only files under `SDD/` and a feature
  that is not `Delivered`
- When the traceability check runs
- Then that feature does not fail for a missing test

- Given a diff that changes only files under `SDD/` and a
  `Delivered` feature
- When the traceability check runs
- Then that feature is checked

### REQ-HRN-014

- Given a missing `SDD/AI_ROOT.md`
- When the traceability check runs
- Then the check fails

- Given a missing `SDD/_shared/traceability.md`, a missing
  `SDD/project/tech-stack.md`, a missing feature PRD, or a missing
  feature status file
- When the traceability check runs
- Then the check fails

### REQ-HRN-015

- Given a feature that is not `Delivered` and has no spec
- When the traceability check runs
- Then the check does not fail for the missing spec

- Given a `Delivered` feature with no spec
- When the traceability check runs
- Then the check fails

### REQ-HRN-016

- Given no file under `SDD/decisions/`
- When the traceability check runs
- Then the check does not fail for a missing ADR

### REQ-HRN-017

- Given no documentation-generator version in the tech stack
- When the harness step runs
- Then no documentation generator is added

- Given a documentation-generator version is listed
- When the harness adds and runs that generator
- Then that generator runs

### REQ-HRN-018

- Given CI check commands listed in the tech stack
- When a pull request is opened
- Then CI runs those commands

- Given no CI check commands in the tech stack
- When a pull request is opened
- Then no CI workflow is invented

### REQ-HRN-019

- Given a build command that does not invoke an unversioned tool
- When the build runs
- Then the output is static files

- Given a build command that would invoke a tool whose version is
  not listed
- When that command would run
- Then the command does not run

- Given no build command in the tech stack
- When the harness step runs
- Then no build command is invented

### REQ-HRN-020

- Given a harness step that needs a tool version or a command, and
  that version or command is absent
- When that step would run
- Then it does not run and no pin is invented

- Given the traceability check, which needs no tool version and no
  command
- When the harness runs
- Then the traceability check still runs

## Owner-only

The agent MUST NOT do these.

- Write exact tool versions into `SDD/project/tech-stack.md`.
- Configure repository merge settings and branch protection to match
  [git](../../_shared/skills/git/SKILL.md).
- Connect the host recorded in the tech stack so that host publishes
  `main` after the owner merges.
- At Namecheap, set the DNS records that host requires for
  `abindran.com`.
- Store host and DNS secrets outside the repository.

## Open questions

1. Which exact tools, versions, commands, coverage threshold, CI
   check commands, license, and documentation generator should
   `SDD/project/tech-stack.md` pin? Every such line there is
   `not pinned`.
2. Which host should that file pin? The choices and the proposed
   default are the hosting question in `SDD/prd/002-blog/prd.md`.

Status, shipped specs, and append-only PRDs: [workflow](../../_shared/workflow.md).
