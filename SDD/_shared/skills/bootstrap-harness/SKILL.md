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
NEVER name a tool, version, or command that the stack file does not
list.
IF the tech stack does not list a tool, exact version, or command a
step needs, THEN stop. Do not invent a pin. Do not scaffold that step.

1. WHEN the stack lists the framework pins, the runtime pins, and an
   install command, MUST scaffold the app with those pins, a
   lockfile, and frozen installs. IF it lists no install command,
   THEN do not invent one and do not scaffold.
2. WHEN the stack names a type checker, MUST enable that strict type
   checking. IF it names none, THEN do not add one.
3. WHEN the stack names a lint check, MUST add it and MUST run it
   when a commit is created. WHEN the stack names a format check,
   MUST add it and MUST run it when a commit is created. Each named
   check MUST fail on any warning. IF the stack names no lint check,
   THEN do not invent one. IF the stack names no format check, THEN
   do not invent one.
4. WHEN the stack names unit tests, MUST add those tests. WHEN it
   also names a coverage threshold, MUST enforce that threshold. IF
   it names no unit tests, THEN do not invent them and do not enforce
   a threshold. IF it names unit tests and no threshold, THEN do not
   invent a threshold.
5. WHEN the stack names integration tests or an end-to-end runner,
   MUST add those tests. IF it names neither, THEN do not add a
   runner.
6. MUST add a traceability check. Follow
   [traceability](../../traceability.md). Do not restate it.
7. WHEN the stack names a documentation generator, MUST add it. IF it
   names none, THEN do not add one.
8. WHEN the stack names CI checks, MUST add a CI workflow that runs
   those checks on each pull request. Merge is governed by
   [git](../git/SKILL.md).
9. WHEN the stack names a build command, MUST build static output
   with that command. IF it names none, THEN do not invent one. The
   owner connects the host named in the stack. Do not connect that
   host.
10. MUST list owner-only steps in the pull request, and NEVER work
    around them: repository merge settings in [git](../git/SKILL.md),
    connecting the host, and secrets. A feature PRD may list further
    owner-only steps. NEVER work around those either.
