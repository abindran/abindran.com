---
name: git
description: >
  MUST use before a branch, a commit, or a pull request.
  The only home for branch names, pull-request titles, squash-merge,
  never merging a pull request, rebase, and the fresh-context review
  required before a pull request.
---

# Git

This file is the only home for git rules. Do not restate them.

## Branch

NEVER commit or push directly to `main`.
NEVER create a branch without this skill.

1. Pick one change type.
   - `feature` for a new feature.
   - `bugfix` for a bug fix.
   - `build` for a dependency, build change, or third-party upgrade.
   - `enhancement` for an improvement to an existing feature.
   - `hotfix` for an urgent production fix.
   - `docs` for a documentation-only change.
2. Build `<type>__<desc>`.
   - Use lowercase letters, digits, and underscores only.
   - Put a double underscore after the type.
   - Separate words with a single underscore.
3. Validate the name against:

   `^(feature|bugfix|build|enhancement|hotfix|docs)__[a-z0-9]+(_[a-z0-9]+)*$`

4. Update `main`, then create the branch from that `main`.
5. Before a pull request, rebase this branch onto the latest `main`.
   NEVER merge `main` into the branch.
   IF a merge lands on `main` before cleanup, rebase onto that `main`
   and drop the obsolete commits. Do not create a merge commit.

The type and the pull-request title prefix MUST match.

Examples:

- `feature__three_pane_new_ui`
- `bugfix__zone12_modal_not_closed_on_transition`
- `bugfix__change_group_member_to_moderator`
- `build__ember_1_7_0_upgrade`
- `enhancement__rest_2_0`
- `docs__sdd_review_cap`

## Pull request

NEVER open a pull request without this skill and the pull-request template.

1. Before a pull request is opened, a fresh-context review MUST return
   `Pass`. Follow [review](../review/SKILL.md). The verdict in the
   feature status file MUST be `Pass`. WHEN the branch includes more
   than one feature status file, each of those files MUST record
   `Pass`. Follow [status](../../templates/status.md).
2. Check the branch name against [Branch](#branch).
3. Run the lint and tests whose exact versions are listed in
   [the tech stack](../../../project/tech-stack.md). Follow
   [traceability](../../traceability.md). IF that version is absent,
   THEN do not invent a run.
4. Pick the template.
   - `bugfix__` and `hotfix__`: `?template=bugfix.md`.
   - Every other branch: the default template.
5. Fill every section.
   - Spec: path to the spec, or N/A.
   - Requirements: REQ IDs, or N/A.
   - Summary: why, and what.
   - Bug fix also: Current behavior, Expected behavior, Root cause.
   - QA: the spec's Given/When/Then scenarios, or the PRD scenarios
     when the spec is N/A.
   - Validation: copy the table from the feature status file.
     Follow [status](../../templates/status.md).
6. Target `main`.
7. Title: `[CHANGE_TYPE] Short description`.
   `CHANGE_TYPE` MUST be `FEATURE`, `BUGFIX`, `BUILD`,
   `ENHANCEMENT`, `HOTFIX`, or `DOCS`, and MUST match the branch prefix.
   It MUST match `^\[(FEATURE|BUGFIX|BUILD|ENHANCEMENT|HOTFIX|DOCS)\] \S.*$`.
   Example: `[BUILD] Decide tech stack`.
   NEVER use another title format.

## Merge

The agent NEVER merges a pull request.
NEVER merge when CI fails.
ALWAYS squash-merge to one commit. NEVER merge-commit or rebase-merge.
The squash commit message is the pull-request title.
The owner performs the merge.
