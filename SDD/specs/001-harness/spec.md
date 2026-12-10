---
status: Draft
---

# Spec: Harness

Until Deliver, this file records the approved PRD. After Deliver, it
holds shipped behavior only. Follow [workflow](../../_shared/workflow.md).

## Source PRD

`SDD/prd/001-harness/prd.md`, status `Approved`.

Pins are the versions in [the tech stack](../../project/tech-stack.md),
approved with the words `Approved pins`. The host is not a pin.

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).

### REQ-HRN-001

WHEN the install command in the tech stack runs, the system shall
scaffold the app with Astro 7.4.14 and Node.js 26.15.0, commit a
pnpm 12.28.0 lockfile, and install with `pnpm install --frozen-lockfile`.
WHEN CI installs, the system shall not change that lockfile.

- Given the pins in the tech stack
- When CI runs `pnpm install --frozen-lockfile`
- Then the app is scaffolded with those pins and the lockfile is unchanged

### REQ-HRN-002

The system shall type-check with TypeScript 6.0.3, `strict`, and
`noUncheckedIndexedAccess`, using `pnpm exec tsc --noEmit`.

- Given the TypeScript pin
- When `pnpm exec tsc --noEmit` runs
- Then strict checking includes `noUncheckedIndexedAccess`

### REQ-HRN-003

WHEN ESLint, Prettier, Stylelint, or markdownlint-cli2 runs, the
system shall fail on any warning.

- Given a warning from one of those four commands
- When that command runs
- Then the command fails

### REQ-HRN-004

WHEN a commit is created, lefthook 2.3.2 shall run the ESLint,
Prettier, Stylelint, and markdownlint-cli2 commands from the tech
stack.

- Given a local commit
- When the commit is created
- Then lefthook runs all four commands

### REQ-HRN-005

The system shall add Vitest 5.1.2 and `@vitest/coverage-v8` 5.1.2,
run `pnpm exec vitest run --coverage`, and fail when coverage of
lines, branches, functions, or statements under `src/` is below 100%.
Test files do not count.

- Given `src/` with a covered gap
- When `pnpm exec vitest run --coverage` runs
- Then the run fails

### REQ-HRN-006

The system shall not add an integration-test runner. The system shall
add `@playwright/test` 1.65.2 and run `pnpm exec playwright test` with
Chromium only. Zod 4.6.7 validates the cases. The case layout is
[traceability](../../_shared/traceability.md).

- Given the test pins
- When end-to-end tests run
- Then Playwright runs in Chromium and no integration runner is installed

### REQ-HRN-007

The system shall add and run `node scripts/traceability.mjs`. The
check shall read every PRD under `SDD/prd/`. WHEN a feature is
`Delivered`, the check shall also read that feature's spec.

- Given a `Delivered` feature with a spec
- When the traceability check runs
- Then it reads every PRD and that spec

### REQ-HRN-008

The system shall fail the traceability check WHEN a feature status
file's `status` differs from that feature PRD's `status`. WHEN a
feature is `Delivered`, the system shall fail the check IF that
spec's `status` is not `Delivered`.

- Given a status file that does not match its PRD
- When the traceability check runs
- Then the check fails

### REQ-HRN-009

WHILE a feature is `Draft` or `Ready`, the system shall not treat
its requirement IDs as live. WHILE it is `Approved`, its PRD is its
live source. WHILE it is `Delivered`, its spec is its live source.
Another feature may have its own live source at the same time.
`REQ-HRN-010` is the only way a source stops being live.

- Given feature A is `Approved` and feature B is `Delivered`
- When the check decides which IDs are live
- Then A's PRD is A's live source and B's spec is B's live source

### REQ-HRN-010

WHEN a test names an ID that no live source lists, the system shall
fail the traceability check. WHEN a `Delivered` feature's PRD
`supersedes` another PRD, the system shall not treat that other
feature's PRD or spec as a live source. WHILE the superseding feature
is not `Delivered`, the system shall leave the other source live.
"Not a live source" is the same outcome as a withdrawn source.

- Given a test that names an ID no live source lists
- When the traceability check runs
- Then the check fails

- Given feature A and feature B are both `Delivered`, and B's PRD
  `supersedes` A's PRD
- When the check decides which IDs are live
- Then A's PRD and A's spec are not live sources

### REQ-HRN-011

WHEN a diff changes a file outside `SDD/`, the system shall check
every `Delivered` feature. WHEN that same diff has exactly one
feature that is `Approved` and not `Delivered`, the system shall
check that feature even if its spec directory is absent. WHEN that
same diff has more than one such feature, the system shall check
each one whose `SDD/specs/<feature>/` is in the diff, and shall not
check the others. "Each" means every matching feature, not a single
arbitrary one. The system shall not check a `Draft` or `Ready`
feature. The system shall not apply this requirement WHEN the diff
changes only files under `SDD/`. WHEN this requirement checks a
feature, that pull request implements that feature's live
requirements.

Feature 002 may be `Approved` while feature 001 is not `Delivered`.
In that case more than one feature is `Approved` and not `Delivered`,
so an outside-`SDD/` diff checks 002 only when `SDD/specs/002-blog/`
is in that diff. After 001 is `Delivered`, 002's implementation diff
is the outside-`SDD/` diff that checks 002, and that diff ships 002's
tests.

- Given a diff that changes only files under `SDD/` and one
  `Approved` feature
- When the traceability check runs
- Then REQ-HRN-011 does not check that feature

- Given a diff that changes a file outside `SDD/`, feature 001 is
  `Approved` and not `Delivered`, and feature 002 is `Approved` and
  not `Delivered`, and only `SDD/specs/001-harness/` is in the diff
- When the traceability check runs
- Then feature 001 is checked and feature 002 is not

- Given a diff that changes a file outside `SDD/` and feature 001 is
  `Delivered`
- When the traceability check runs
- Then feature 001 is checked even if its spec directory is absent

### REQ-HRN-012

WHEN a checked feature has a live requirement and no test carries
that requirement's ID, the system shall fail the traceability check.
WHEN a test does not carry a requirement ID, the system shall fail
the traceability check.

- Given a checked feature whose live requirement has no test carrying
  its ID
- When the traceability check runs
- Then the check fails

- Given a test that carries no requirement ID
- When the traceability check runs
- Then the check fails

### REQ-HRN-013

WHEN a diff changes only files under `SDD/`, the system shall check
a feature only WHEN that feature is `Delivered`. A feature that is
not `Delivered` shall not fail that diff for a missing test.

- Given a diff that changes only files under `SDD/`
- When the traceability check runs
- Then a `Delivered` feature is checked and an `Approved` feature
  does not fail for a missing test

### REQ-HRN-014

The system shall fail the traceability check IF
`SDD/_shared/traceability.md`, `SDD/AI_ROOT.md`, or
`SDD/project/tech-stack.md` is missing, OR IF a feature PRD or its
`SDD/specs/<feature>/status.md` is missing.

- Given a missing `SDD/project/tech-stack.md`
- When the traceability check runs
- Then the check fails

### REQ-HRN-015

The system shall fail the traceability check WHEN a `Delivered`
feature has no spec. The system shall not fail WHEN a feature that
is not `Delivered` has no spec.

- Given a `Delivered` feature with no spec
- When the traceability check runs
- Then the check fails

- Given a feature that is not `Delivered` and has no spec
- When the traceability check runs
- Then the check does not fail for the missing spec

### REQ-HRN-016

The system shall not fail the traceability check because an ADR is
missing.

- Given no file under `SDD/decisions/`
- When the traceability check runs
- Then the check does not fail for a missing ADR

### REQ-HRN-017

The tech stack names no documentation generator. The system shall
not add TypeDoc or any other documentation generator.

- Given the documentation-generator pin is none
- When the harness is built
- Then no documentation generator is installed

### REQ-HRN-018

WHEN a pull request is opened, the system shall run the ten CI
commands listed in the tech stack, in that order. The traceability
check is command 9 of that list.

- Given a pull request
- When CI starts
- Then it runs those ten commands, including `node scripts/traceability.mjs`

### REQ-HRN-019

WHEN the build runs, the system shall run `pnpm exec astro build`
and write static files to `dist`. The Astro version that command
runs is the App pin, Astro 7.4.14. There is not a second Astro
version on the build-command line.

- Given the App pin and the build command
- When `pnpm exec astro build` runs
- Then `dist` contains the static files built with Astro 7.4.14

### REQ-HRN-020

The system shall not invent a pin. The system shall not be
`Delivered` until the pins in the tech stack are the ones the owner
approved and the harness is built from them. A line whose value is
`none` is a decision, not a missing pin. The host is not a pin.
The traceability check and the owner-only list do not need a pin,
and the system shall still perform both. The pull request shall
list the owner-only steps in the PRD.

- Given the pins in the tech stack
- When the harness is built
- Then no unlisted tool is installed, and the owner-only list is
  still written in the pull request

## Out of scope

- Blog pages, posts, tags, feeds, and visual design.
- An integration-test runner.
- A documentation generator.
- A CSS framework.
- A direct Shiki dependency.
- Choosing the production host.
- Connecting the host, Namecheap DNS, secrets, and repository merge
  settings. Those stay owner-only.

## Open questions

1. Which host should the tech stack pin? Cloudflare Pages is
   provisional. The owner has not chosen. The choices remain the
   hosting question in `SDD/prd/002-blog/prd.md`.

`status` values and transitions: [workflow](../../_shared/workflow.md).
