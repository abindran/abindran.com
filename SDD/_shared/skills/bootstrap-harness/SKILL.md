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
A step that installs a tool or runs a command runs only WHEN the tech
stack lists that step's exact version, or the command text when the
step is a command. IF that version or command text is absent, THEN
stop. Do not invent a pin. Do not run that step.
The traceability check and the owner-only list do not install a tool
and do not run a command. Those steps stay required.

1. WHEN the stack lists a framework version, a runtime version, and
   an    install command, MUST scaffold the app with those pins, commit a
   lockfile, and use a frozen install. WHEN CI installs, it MUST NOT
   change that lockfile. IF any of those three is absent,
   THEN do not scaffold and do not invent the missing pin.
2. WHEN the stack lists a type-checker version, MUST enable the
   strict type checking it names. IF that version is absent, THEN do
   not add a type checker.
3. WHEN the stack lists a lint-check version, MUST add it and MUST
   run it when a commit is created. WHEN the stack lists a
   format-check version, MUST add it and MUST run it when a commit
   is created. Each named check MUST fail on any warning. IF a
   version is absent, THEN do not invent that check.
4. WHEN the stack lists a unit-test version and a coverage threshold
   value, MUST add those tests, run them, and enforce that value.
   WHEN it lists a unit-test version and the coverage threshold line
   has no value, MUST add those tests, run them, and not invent a
   value. IF the unit-test version is absent, THEN do not invent
   tests and do not enforce a threshold.
5. WHEN the stack lists an integration-test version, MUST add those
   tests and run them. IF that version is absent, THEN do not invent
   them. WHEN the stack lists an end-to-end runner version, MUST add
   that runner and run it. IF that version is absent, THEN do not
   invent a runner.
6. MUST add a traceability check. Follow
   [traceability](../../traceability.md). Do not restate it.
7. WHEN the stack lists a documentation-generator version, MUST add
   it and run it. IF that version is absent, THEN do not add one.
8. WHEN the stack lists the CI check commands, MUST add a CI workflow
   that runs those commands on each pull request. IF those commands
   are absent, THEN do not invent a workflow. Merge is governed by
   [git](../git/SKILL.md).
9. WHEN the stack lists a build command, MUST build static output
   with that command. IF that command would invoke a tool whose exact
   version is not listed, THEN do not run that command. IF that
   command is absent, THEN do not invent one. The owner connects the
   host named in the stack. Do not connect that host.
10. MUST list owner-only steps in the pull request, and NEVER work
    around them: repository merge settings in [git](../git/SKILL.md),
    connecting the host, and secrets. A feature PRD may list further
    owner-only steps. NEVER work around those either.
