# Workflow

Gates, in order. Do not skip one.

1. PRD
2. Review the PRD
3. Spec
4. Review the spec
5. Plan
6. Review the plan
7. Tasks
8. Implement
9. Tests
10. Review the code
11. Verify
12. Deliver

Follow [review](skills/review/SKILL.md) at each Review step.

The owner approves the PRD, the spec, and the plan. The owner merges
by the rule in [git](skills/git/SKILL.md).

`status` is `Draft`, `Ready`, `Approved`, or `Delivered`.

- `Draft` to `Ready`
- `Ready` to `Approved` or `Draft`
- `Approved` to `Delivered`

The feature status file's `status` matches the PRD `status`.
The author writes each status change. The reviewer records the
verdict and does not change `status`.
A review verdict of `Pass` on the PRD moves the PRD and the feature
status file from `Draft` to `Ready`. A review verdict of `Pass` on
the spec moves only the spec from `Draft` to `Ready`. A review
verdict of `Pass` on the plan moves only the plan from `Draft` to
`Ready`. The owner's approval of the PRD moves the PRD and the
feature status file from `Ready` to `Approved`. The owner's approval
of the spec or the plan moves only that artifact from `Ready` to
`Approved`. IF the owner returns an artifact from `Ready` to `Draft`,
that artifact's `status` becomes `Draft`, and the feature status file
follows the PRD. Deliver moves the PRD, the feature status file, and
the spec from `Approved` to `Delivered`. A feature PRD may require
its `status` to stay `Draft` or `Ready` until another feature is
`Delivered`. Follow that PRD.

MUST read the feature [status](templates/status.md) file first when
resuming. State lives in files. NEVER in chat.
NEVER approve your own gate.
MUST write an approval only in the turn that carries the owner's
explicit approval, and MUST quote it.

## PRD

Draft the PRD. Do not write a spec before approval.

## Spec

Write the spec from the approved PRD. Until Deliver, that spec
records the approved PRD. At Deliver it is shipped behavior. Follow
[Shipped behavior](#shipped-behavior).
Follow [requirements format](requirements-format.md).
Do not write production code. Do not widen the PRD.

## Plan

Draft the plan from the approved spec.
Do not start implementation. Do not add work the spec does not require.

## Tasks

Split the approved plan into ordered tasks. Each task names a
requirement ID.
Do not start before the plan is approved.

## Implement

Change code only for an approved spec and a requirement ID.
Do not add work the spec does not require.
Do not open a pull request from this gate.

## Tests

Write tests after the implementation.
Follow [traceability](traceability.md).
Do not weaken a requirement so a test passes.

## Verify

Open the pull request by following [git](skills/git/SKILL.md).

## Deliver

After the work is done and verified, update the spec and set the PRD
`status`, the feature status file's `status`, and the spec `status`
to `Delivered`. Follow [Shipped behavior](#shipped-behavior).

## Shipped behavior

After Deliver, specs under `SDD/specs` describe shipped behavior
only. Before Deliver, the spec records the approved PRD.
Proposed behavior stays in the PRD `Changes` section until Deliver.
A PRD whose `status` is `Delivered` MUST NEVER be edited.
A change to shipped behavior MUST be a new PRD.
Its `supersedes` lists the PRD paths it replaces, or is empty.
