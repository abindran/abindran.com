---
status: Approved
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
  the tech stack.

## Non-goals

- Blog pages, posts, tags, feeds, or visual design. Those belong to
  `SDD/prd/002-blog/prd.md`.
- Choosing a version in this PRD. Versions are pinned at the spec gate.
- Choosing the production host. That question lives in the blog PRD.

## Changes

- `REQ-HRN-001` added. WHEN `SDD/project/tech-stack.md` lists a
  framework version, a runtime version, and an install command, the
  system shall scaffold the app with those pins, commit a lockfile,
  and use a frozen install. WHEN CI installs dependencies, the system
  shall not change that lockfile.
- `REQ-HRN-002` added. WHEN `SDD/project/tech-stack.md` lists a
  type-checker version, the system shall enable the strict type
  checking it names.
- `REQ-HRN-003` added. WHEN lint or format runs, the system shall
  fail on any warning.
- `REQ-HRN-004` added. WHEN `SDD/project/tech-stack.md` lists a
  lint-check version, the system shall add that check and run it
  when a commit is created. WHEN that file lists a format-check
  version, the system shall add that check and run it when a commit
  is created. Both may be listed together.
- `REQ-HRN-005` added. WHEN `SDD/project/tech-stack.md` lists a
  unit-test version and a coverage threshold value, the system shall
  add those tests, run them, and enforce that value.
- `REQ-HRN-006` added. WHEN `SDD/project/tech-stack.md` lists an
  integration-test version, the system shall add those tests and run
  them. WHEN that file lists an end-to-end runner version, the
  system shall add that runner and run it.
- `REQ-HRN-007` added. The system shall add and run a traceability
  check that reads every feature PRD under `SDD/prd/`. WHEN a
  feature is `Delivered`, the system shall also read that feature's
  spec.
- `REQ-HRN-008` added. The system shall fail the traceability check
  WHEN a feature status file's `status` differs from that feature
  PRD's `status`. WHEN a feature is `Delivered`, the system shall
  fail the traceability check IF its spec's `status` is not
  `Delivered`.
- `REQ-HRN-009` added. WHILE a feature `status` is `Draft` or
  `Ready`, the system shall not treat that feature's requirement IDs
  as live. WHILE a feature `status` is `Approved`, the system shall
  treat that feature's PRD as the live source of that feature's
  requirement IDs, unless `REQ-HRN-010` says that source is not live.
  WHILE a feature `status` is `Delivered`, the system shall treat
  that feature's spec as the live source of that feature's
  requirement IDs, unless `REQ-HRN-010` says that source is not live.
  Another feature may have its own live source at the same time.
- `REQ-HRN-010` added. WHEN a test names an ID that no live source
  lists, the system shall fail the traceability check. WHEN a
  `Delivered` feature's PRD `supersedes` another PRD, the system
  shall not treat that other feature's PRD or its spec as a live
  source. WHILE the superseding feature is not `Delivered`, the
  system shall not apply that supersession.
- `REQ-HRN-011` added. WHEN a diff changes a file outside `SDD/`,
  the system shall check every `Delivered` feature. WHEN that same
  diff has exactly one feature that is `Approved` and not
  `Delivered`, the system shall check that feature. WHEN that same
  diff has more than one such feature, the system shall check one
  only WHEN `SDD/specs/<feature>/` is in the diff. The system shall
  not check a `Draft` or `Ready` feature. The system shall not apply
  this requirement WHEN a diff changes only files under `SDD/`.
  WHEN this requirement checks a feature, that pull request
  implements that feature's live requirements.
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
  it.
- `REQ-HRN-018` added. WHEN a pull request is opened and
  `SDD/project/tech-stack.md` lists CI check commands, the system
  shall run those commands.
- `REQ-HRN-019` added. WHEN `SDD/project/tech-stack.md` lists a build
  command and the exact versions of the tools that command runs, the
  system shall build static files with that command.
- `REQ-HRN-020` added. The system shall not invent a pin. The system
  shall not be `Delivered` until the spec-gate pins are written and
  the harness is built from them. The traceability check and the
  owner-only list do not need a pin, and the system shall still
  perform both. The pull request shall list the owner-only steps in
  this PRD.

## Acceptance

### REQ-HRN-001

- Given the framework version, runtime version, and install command
  pinned at the spec gate
- When the harness is built and CI installs
- Then the app is scaffolded with those pins, a lockfile is
  committed, the install is frozen, and CI does not change the
  lockfile

### REQ-HRN-002

- Given a type-checker version pinned at the spec gate
- When the harness is built
- Then that strict type checking is enabled

### REQ-HRN-003

- Given a lint or format warning
- When that check runs
- Then the check fails

### REQ-HRN-004

- Given a lint-check version and a format-check version pinned at
  the spec gate
- When a commit is created
- Then both checks are added and both run

### REQ-HRN-005

- Given a unit-test version and a coverage threshold value pinned at
  the spec gate
- When the harness is built
- Then those tests are added, they run, and a run below that value
  fails

### REQ-HRN-006

- Given an integration-test version and an end-to-end runner version
  pinned at the spec gate
- When the harness is built
- Then both are added and both run

### REQ-HRN-007

- Given feature PRDs, including one `Delivered` feature with a spec
- When the traceability check is added
- Then the check runs, reads every PRD, and reads that spec

### REQ-HRN-008

- Given a status file whose `status` differs from its PRD, or a
  `Delivered` feature whose spec `status` is not `Delivered`
- When the traceability check runs
- Then the check fails

### REQ-HRN-009

- Given feature A is `Approved` and feature B is `Delivered`, and
  `REQ-HRN-010` does not say either source is not live
- When the traceability check decides which IDs are live
- Then A's PRD is A's live source and B's spec is B's live source

### REQ-HRN-010

- Given a test that names an ID no live source lists
- When the traceability check runs
- Then the check fails

- Given feature B is `Delivered` and its PRD `supersedes` feature A,
  and feature A is `Delivered`
- When the traceability check decides which IDs are live
- Then A's PRD and A's spec are not live sources

### REQ-HRN-011

- Given a diff that changes a file outside `SDD/` and exactly one
  `Approved` feature that is not `Delivered`, and that feature's
  spec directory is absent
- When the traceability check runs
- Then that feature is checked, and the pull request implements that
  feature's live requirements

- Given a diff that changes only files under `SDD/` and one
  `Approved` feature
- When the traceability check runs
- Then this requirement does not check that feature

### REQ-HRN-012

- Given a checked feature whose live requirement has no test that
  carries its ID
- When the traceability check runs
- Then the check fails

- Given a test that carries no requirement ID
- When the traceability check runs
- Then the check fails

### REQ-HRN-013

- Given a diff that changes only files under `SDD/`
- When the traceability check runs
- Then a `Delivered` feature is checked and a feature that is not
  `Delivered` does not fail for a missing test

### REQ-HRN-014

- Given a missing `SDD/AI_ROOT.md`, `SDD/_shared/traceability.md`,
  `SDD/project/tech-stack.md`, feature PRD, or feature status file
- When the traceability check runs
- Then the check fails

### REQ-HRN-015

- Given a `Delivered` feature with no spec
- When the traceability check runs
- Then the check fails

- Given a feature that is not `Delivered` and has no spec
- When the traceability check runs
- Then the check does not fail for the missing spec

### REQ-HRN-016

- Given no ADR
- When the traceability check runs
- Then the check does not fail for the missing ADR

### REQ-HRN-017

- Given a documentation-generator version pinned at the spec gate
- When the harness is built
- Then that generator is added and it runs

### REQ-HRN-018

- Given CI check commands pinned at the spec gate
- When a pull request is opened
- Then CI runs those listed commands

### REQ-HRN-019

- Given a build command and the exact versions of the tools it runs
- When the harness builds
- Then the output is static files

### REQ-HRN-020

- Given a pin that is not written yet
- When a step would invent it, or this feature would be `Delivered`
- Then no pin is invented, the feature is not `Delivered`, and the
  traceability check and the owner-only list are still performed
- And the pull request lists the owner-only steps below

## Owner-only

The agent MUST NOT do these.

- Write the spec-gate pins into `SDD/project/tech-stack.md`.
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
   `SDD/project/tech-stack.md` pin at the spec gate?
2. Which host should that file pin? The choices and the proposed
   default are the hosting question in `SDD/prd/002-blog/prd.md`.

Status, shipped specs, and append-only PRDs: [workflow](../../_shared/workflow.md).
