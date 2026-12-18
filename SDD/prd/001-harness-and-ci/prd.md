---
status: Draft
supersedes: []
---

# PRD: Harness and CI

## Problem

The monorepo has no harness. Nothing checks the workspace,
types, lint, design tokens, tests, screenshots, or the
iPhone viewport before a later feature is built.

## Users

- The owner, who writes and publishes from an iPhone as well
  as from a desktop.
- The AI agents.

## Goals

A harness for `abindran.com` so later features are checked
before merge. Tools live in
[tech stack](../../project/tech-stack.md). Principles live in
[constitution](../../project/constitution.md). Do not restate
either file.

- Workspace with `apps/main` and `apps/blog`: `REQ-HAR-001`.
- Design-token codegen from Node built-ins, Stylelint
  `declaration-strict-value`, and `@google/design.md lint`:
  `REQ-HAR-002`, `REQ-HAR-003`, `REQ-HAR-004`.
- Vitest under `tests/` with `[REQ-...]` in the test name:
  `REQ-HAR-005`.
- Playwright under `automation/` with `@REQ-...`, screenshot
  capture for visual QA, and a mobile Safari / iOS viewport:
  `REQ-HAR-006`.
- TypeScript, lint, and build: `REQ-HAR-007`.
- GitHub Actions on every pull request: `REQ-HAR-008`.
- The author can write, preview across platforms, and publish
  from an iPhone. The CMS workflow is mobile Safari and
  PWA-friendly, touch-friendly, persists drafts, and publishes
  in one tap: `REQ-HAR-009`.

## Non-goals

- Choosing visual token values. The owner supplies those.
- A second site design. Agents do not invent one.

## Owner-only

The agent MUST list these and MUST NEVER work around them.

- Approving this PRD, the spec, and the plan.
- Supplying visual token values in `SDD/design/`.
- Naming the package manager, exact versions, and the
  `apps/main` framework.
- Squash-only merge, with the pull request title as the
  squash commit message. Follow
  [git](../../_shared/skills/git/SKILL.md).
- Connecting Cloudflare Pages, D1, and any secrets.
- Deciding whether `REQ-HAR-009` is implemented in this
  feature or moved to the upcoming blog feature PRD.

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).

### REQ-HAR-001

The system shall be a monorepo workspace that contains
`apps/main` and `apps/blog`. `apps/main` shall serve
`abindran.com` and shall include a Blog navigation link to
`https://blog.abindran.com`. `apps/blog` shall serve
`blog.abindran.com`.

- Given a clean checkout of this feature
- When the workspace is installed from the lockfile
- Then `apps/main` and `apps/blog` both exist, and the main
  app shows a Blog link to `https://blog.abindran.com`

### REQ-HAR-002

WHEN `SDD/design/tokens/tokens.json` is present, the system
shall generate CSS custom properties and a Tailwind theme
bridge with a Node script that uses only Node built-ins.
The system shall write the same bytes on a second run with
the same input. IF a required top-level key is missing, THEN
the system shall fail that check. The required keys are
`color`, `fontFamily`, `spacing`, `radius`, `breakpoint`,
and `zIndex`. An empty object is a valid leaf until the
owner supplies values.

- Given `tokens.json` whose six required keys are empty
  objects
- When the codegen script runs twice
- Then both runs write the same CSS custom properties and
  the same Tailwind bridge, and the script imports only
  Node built-ins

- Given a token file that omits `zIndex`
- When the codegen script runs
- Then the check fails

### REQ-HAR-003

The system shall fail Stylelint `declaration-strict-value`
when `color`, `background-color`, `font-family`, or
`z-index` is not a custom property from the generated file.
IF application or style code outside that generated file
hard-codes a spacing, radius, or breakpoint value, THEN the
system shall fail the check. Follow
[design source](../../design/README.md).

- Given a style declaration that sets `color` to a literal
- When Stylelint runs
- Then the check fails

- Given a style declaration that sets `color` to a custom
  property from the generated file
- When Stylelint runs
- Then that declaration passes

### REQ-HAR-004

WHEN the design check runs, the system shall lint
`SDD/design/DESIGN.md` with `@google/design.md lint` and
shall fail when that lint reports an error.

- Given the current `SDD/design/DESIGN.md`
- When `@google/design.md lint` runs on that file
- Then the command reports zero errors

### REQ-HAR-005

The system shall run Vitest for the tests under `tests/`.
Each of those test names shall include `[REQ-...]` for the
requirement it covers. Follow
[traceability](../../_shared/traceability.md).

- Given the Vitest suite for this feature
- When Vitest runs
- Then it runs tests under `tests/`, and each test name
  includes a `[REQ-...]` id

### REQ-HAR-006

The system shall run Playwright tests under `automation/`.
Each of those tests shall carry `@REQ-...`. The system shall
capture screenshots for visual QA and shall keep them as
artifacts. The system shall cover mobile viewports. That
coverage shall include a mobile Safari / iOS viewport
project that uses WebKit and an iPhone viewport, so the
iPhone authoring rule in
[constitution](../../project/constitution.md) and
[tech stack](../../project/tech-stack.md) can be tested
from the harness.
Follow [traceability](../../_shared/traceability.md).

- Given a Playwright test under `automation/` tagged
  `@REQ-HAR-006`
- When Playwright runs
- Then the test runs, and the run stores a screenshot
  artifact for visual QA

- Given the mobile Safari project
- When Playwright runs that project
- Then the browser is WebKit and the viewport is an iPhone
  viewport

### REQ-HAR-007

The system shall typecheck with TypeScript, shall fail lint
on any warning, and shall build `apps/main` and `apps/blog`.

- Given the workspace
- When the TypeScript check runs
- Then a type error fails the check and a clean tree passes

- Given the workspace
- When lint runs
- Then any warning fails the check

- Given the workspace
- When the build runs
- Then `apps/main` and `apps/blog` both build

### REQ-HAR-008

WHEN a pull request is opened or updated, the system shall
run GitHub Actions for install, the TypeScript check, lint,
Stylelint, `@google/design.md lint`, the token codegen
check, Vitest, Playwright (including the mobile Safari / iOS
viewport and screenshot capture), and the build. IF one of
those checks fails, THEN the pull request check shall fail.

- Given a pull request whose Playwright iOS project fails
- When GitHub Actions finishes
- Then the pull request check fails

- Given a pull request where every check in this requirement
  passes
- When GitHub Actions finishes
- Then the pull request check passes

### REQ-HAR-009

WHILE the author is in mobile Safari on an iPhone, the
system shall let the author write content, preview it on
each distribution platform named in the tech stack, persist
a draft across a reload, and publish with one tap. The CMS
workflow shall be PWA-friendly and responsive, and editing
shall be touch-friendly.

- Given the CMS on an iPhone viewport in mobile Safari
- When the author writes an entry and reloads before
  publishing
- Then the draft text is still present

- Given that draft
- When the author opens the preview for each platform in
  the tech stack
- Then each preview shows the current entry

- Given that draft and those previews
- When the author taps publish once
- Then the entry is published and the workflow does not ask
  for a second confirm

## Out of scope

- Owner-supplied color, type, spacing, radius, breakpoint,
  and z-index values.
- A physical iPhone device lab. `REQ-HAR-006` covers a
  WebKit iPhone viewport.
- Production deploy wiring, until the owner adds it to this
  PRD. Release rules stay in the git skill.
- Inventing package versions or an `apps/main` framework.

`REQ-HAR-009` is in this draft because the owner asked for
it here. Implementing the CMS, the distribution connectors,
and Resend is otherwise planned for the upcoming blog
feature PRD. See Open questions.

## Open questions

- Does `REQ-HAR-009` stay in this feature, or does the
  upcoming blog feature PRD implement the CMS workflow while
  this feature keeps the mobile Safari / iOS viewport in
  `REQ-HAR-006`?
- Which package manager, Node version, and exact dependency
  versions should this file's implementation pin?
- Which framework and rendering mode does `apps/main` use?
- Which Astro output setting matches hybrid SSG on the
  pinned Astro version?
- For a sandbox surface, when is it Sandpack and when is it
  Godbolt?
- Should a check fail when `DESIGN.md` and `tokens.json`
  disagree after the owner supplies values?
- Which bootstrap-harness steps are in this feature, given
  the stack does not yet pin them: coverage threshold,
  pre-commit hook, traceability CI, doc generation, and the
  Wrangler release workflow?
- Is WebKit at an iPhone viewport enough for mobile Safari
  coverage, or is a physical iOS device also required?
- What is the first release version, if this feature
  includes the git skill's release workflow? The skill
  default is `v0.1.0`.

## Changes

- `REQ-HAR-001` added. Monorepo workspace with `apps/main`
  and `apps/blog`, and a Blog link to `blog.abindran.com`.
- `REQ-HAR-002` added. Node built-ins codegen from
  `tokens.json` to CSS custom properties and a Tailwind
  bridge.
- `REQ-HAR-003` added. Stylelint `declaration-strict-value`
  and a ban on hard-coded spacing, radius, and breakpoints.
- `REQ-HAR-004` added. `@google/design.md lint` on
  `SDD/design/DESIGN.md`.
- `REQ-HAR-005` added. Vitest under `tests/` with
  `[REQ-...]` in the test name.
- `REQ-HAR-006` added. Playwright under `automation/` with
  `@REQ-...`, visual QA screenshots, and a mobile Safari /
  iOS viewport.
- `REQ-HAR-007` added. TypeScript, lint, and build of both
  apps.
- `REQ-HAR-008` added. GitHub Actions runs those checks on
  every pull request.
- `REQ-HAR-009` added. iPhone authoring: write, preview
  across platforms, persist a draft, and one-tap publish
  from mobile Safari, with a PWA-friendly touch-friendly CMS.

Status, shipped specs, and append-only PRDs:
[workflow](../../_shared/workflow.md).
