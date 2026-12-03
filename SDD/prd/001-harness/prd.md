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

- `REQ-HRN-001` added. The system shall install only exact versions
  listed in `SDD/project/tech-stack.md` and shall commit a lockfile.
  WHEN CI installs dependencies, the system shall not change that
  lockfile.
- `REQ-HRN-002` added. The system shall enable the strict type
  checking named in `SDD/project/tech-stack.md`. IF that file names
  no type checker, THEN the system shall not add one.
- `REQ-HRN-003` added. WHEN lint or format runs, the system shall
  fail on any warning.
- `REQ-HRN-004` added. WHEN a commit is created, the system shall run
  the lint and format checks named in `SDD/project/tech-stack.md`.
- `REQ-HRN-005` added. The system shall run unit tests and shall
  enforce the coverage threshold named in `SDD/project/tech-stack.md`.
- `REQ-HRN-006` added. The system shall run the end-to-end checks
  named in `SDD/project/tech-stack.md`. IF that file names none, THEN
  the system shall not add an end-to-end runner.
- `REQ-HRN-007` added. The system shall run a traceability check that
  reads every feature PRD under `SDD/prd/`.
- `REQ-HRN-008` added. The system shall fail the traceability check
  WHEN a feature status file's `status` differs from that feature
  PRD's `status`.
- `REQ-HRN-009` added. BEFORE a feature `status` is `Delivered`, the
  system shall treat that feature's PRD as the only live source of
  requirement IDs. AFTER it is `Delivered`, the system shall treat
  that feature's spec as the only live source.
- `REQ-HRN-010` added. WHEN a test names an ID that no live source
  lists, the system shall fail the traceability check. The system
  shall not treat a superseded spec as a live source. WHEN a
  `Delivered` feature's PRD `supersedes` another PRD, the system
  shall remove that other spec from the live set.
- `REQ-HRN-011` added. WHEN a diff changes a file outside `SDD/`, the
  system shall check every `Delivered` feature, and every feature
  that is not `Delivered` whose `SDD/specs/<feature>/` is in the
  diff. IF exactly one feature is not `Delivered`, THEN the system
  shall check it even when its spec directory is not in the diff. IF
  more than one feature is not `Delivered` and one of those spec
  directories is not in the diff, THEN the system shall fail the
  check for that feature.
- `REQ-HRN-012` added. WHEN a checked feature has a live requirement
  with no test, the system shall fail the traceability check.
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
- `REQ-HRN-017` added. WHEN `SDD/project/tech-stack.md` names a
  documentation generator, the system shall run it. IF it names
  none, THEN the system shall not add one.
- `REQ-HRN-018` added. WHEN a pull request is opened, the system
  shall run in CI every check named in `SDD/project/tech-stack.md`.
- `REQ-HRN-019` added. The system shall build static files with the
  build command named in `SDD/project/tech-stack.md`.

## Acceptance

### REQ-HRN-001

- Given exact versions and an install command in the tech stack
- When CI installs dependencies
- Then the lockfile is unchanged and no unlisted version is installed

### REQ-HRN-002

- Given no type checker in the tech stack
- When the harness is built
- Then no type checker is added

### REQ-HRN-003

- Given a lint or format warning
- When that check runs
- Then the check fails

### REQ-HRN-004

- Given lint and format commands in the tech stack
- When a commit is created
- Then those checks run

### REQ-HRN-005

- Given a coverage threshold in the tech stack
- When unit tests run
- Then a run below that threshold fails

### REQ-HRN-006

- Given no end-to-end runner in the tech stack
- When the harness is built
- Then no end-to-end runner is added

### REQ-HRN-007

- Given feature PRDs under `SDD/prd/`
- When the traceability check runs
- Then it reads each of those PRDs

### REQ-HRN-008

- Given a feature whose status file `status` differs from its PRD
- When the traceability check runs
- Then the check fails

### REQ-HRN-009

- Given a feature that is not `Delivered`
- When the traceability check decides which IDs are live
- Then only that feature's PRD is the live source

### REQ-HRN-010

- Given a test that names an ID no live source lists
- When the traceability check runs
- Then the check fails

### REQ-HRN-011

- Given a diff that changes a file outside `SDD/` and exactly one
  feature that is not `Delivered`
- When the traceability check runs
- Then that feature is checked even if its spec directory is absent
  from the diff

### REQ-HRN-012

- Given a checked feature with a live requirement and no test
- When the traceability check runs
- Then the check fails

### REQ-HRN-013

- Given a diff that changes only files under `SDD/` and a feature
  that is not `Delivered`
- When the traceability check runs
- Then that feature does not fail for a missing test

### REQ-HRN-014

- Given a missing `SDD/AI_ROOT.md`
- When the traceability check runs
- Then the check fails

### REQ-HRN-015

- Given a feature that is not `Delivered` and has no spec
- When the traceability check runs
- Then the check does not fail for the missing spec

### REQ-HRN-016

- Given no file under `SDD/decisions/`
- When the traceability check runs
- Then the check does not fail for a missing ADR

### REQ-HRN-017

- Given no documentation generator in the tech stack
- When the harness is built
- Then no documentation generator is added

### REQ-HRN-018

- Given checks named in the tech stack
- When a pull request is opened
- Then CI runs those checks

### REQ-HRN-019

- Given a build command in the tech stack
- When the build runs
- Then the output is static files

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
   provider, license, and documentation generator should
   `SDD/project/tech-stack.md` pin? Every such line there is
   `not pinned`.
2. Which host should that file pin? The choices and the proposed
   default are the hosting question in `SDD/prd/002-blog/prd.md`.

Status, shipped specs, and append-only PRDs: [workflow](../../_shared/workflow.md).
