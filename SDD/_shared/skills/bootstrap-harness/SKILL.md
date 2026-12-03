---
name: bootstrap-harness
description: >
  MUST use before the first feature of a project. Read every tool and
  version from SDD/project/tech-stack.md, then scaffold the harness.
---

# Bootstrap the harness

The harness MUST be feature 001. Follow [workflow](../../workflow.md).
Do not restate those gates.

Read every tool and version from
[the tech stack](../../../project/tech-stack.md).
NEVER name a tool or version that the stack file does not list.
IF the tech stack does not list the exact version a step needs, THEN
stop. Do not invent a pin. Do not scaffold that step.

1. WHEN the stack lists the framework and runtime pins, MUST scaffold
   the app with those pins, a lockfile, and frozen installs.
2. WHEN the stack names a type checker, MUST enable that strict type
   checking. IF it names none, THEN do not add one.
3. WHEN the stack names linters and a formatter, MUST add them, and
   MUST fail on any warning.
4. WHEN the stack names a pre-commit hook, MUST add it, and it MUST
   run lint and format. IF it names none, THEN do not add one.
5. WHEN the stack names unit tests and a coverage threshold, MUST add
   those tests and MUST enforce that threshold.
6. WHEN the stack names integration tests or an end-to-end runner,
   MUST add those tests. IF it names neither, THEN do not add a
   runner.
7. MUST add a traceability check. Follow
   [traceability](../../traceability.md). Do not restate it.
8. WHEN the stack names a documentation generator, MUST add it. IF it
   names none, THEN do not add one.
9. WHEN the stack names CI checks, MUST add a CI workflow that runs
   those checks on each pull request. Merge is governed by
   [git](../git/SKILL.md).
10. MUST build the static output named in the stack. The owner
    connects the host named in the stack. Do not connect that host.
11. MUST list owner-only steps in the pull request, and NEVER work
    around them: repository merge settings in [git](../git/SKILL.md),
    connecting the host, and secrets.
