# Tasks: Activity heatmap (LeetCode, Blog, HTB)

## Source spec

[Spec 007 Activity heatmap](spec.md), `REQ-HEAT-001` through
`REQ-HEAT-010`. Plan: [plan.md](plan.md).

## Tasks

- [x] T1. `REQ-HEAT-003`, `REQ-HEAT-005`, `REQ-HEAT-010`.
      Commit activity config (`leetcodeUsername`
      `abindranr`, `htbUserId` `""`), the Spec-empty
      snapshot, and the no-network loaders
      `apps/main/src/lib/activity-config.ts` and
      `apps/main/src/lib/activity-snapshot.ts` (plan I1).
- [x] T2. `REQ-HEAT-002`, `REQ-HEAT-006`, `REQ-HEAT-007`,
      `REQ-HEAT-009`. Add pure grid, intensity, merge, and
      metric helpers in `activity-window.ts`,
      `activity-intensity.ts`, and `activity-merge.ts`
      (plan I2).
- [x] T3. `REQ-HEAT-004`, `REQ-HEAT-006`, `REQ-HEAT-007`,
      `REQ-HEAT-010`. Add the build-time Blog day map
      `activity-blog.ts` and the view model
      `activity-model.ts` (plan I3).
- [x] T4. `REQ-HEAT-003`, `REQ-HEAT-005`, `REQ-HEAT-010`.
      Add the server-side producer
      `scripts/activity/snapshot.ts`, root script
      `activity:snapshot`, and the empty fixture config.
      Verify the producer against a scratch output path
      for `abindranr` with HTB unconfigured, and for the
      empty fixture config. The committed
      `apps/main/src/data/activity-snapshot.json` stays at
      the Spec empty schema per [plan](plan.md) (plan I4).
- [x] T5. `REQ-HEAT-001`, `REQ-HEAT-002`, `REQ-HEAT-003`,
      `REQ-HEAT-004`, `REQ-HEAT-005`, `REQ-HEAT-006`,
      `REQ-HEAT-007`, `REQ-HEAT-008`, `REQ-HEAT-009`,
      `REQ-HEAT-010`. Add `Activity.astro`,
      `activity-heatmap.ts`, `activity.css`, and wire
      Activity after Latest posts and before Connect
      (plan I5).
- [x] T6. `REQ-HEAT-003`, `REQ-HEAT-005`, `REQ-HEAT-010`.
      Add `.github/workflows/activity-snapshot.yml` with
      daily cron `0 6 * * *`, `workflow_dispatch`, and the
      `docs__activity_heatmap_snapshot` docs pull request
      path (plan I6).
- [x] T7. `REQ-HEAT-001` … `REQ-HEAT-010`. Add Gate 9
      tests per [traceability](../../_shared/traceability.md):
      Vitest suites under `tests/activity/` and
      `tests/main/activity-*.test.ts`, activity fixtures and
      fixture builds, `automation/main/activity.spec.ts`,
      `automation/main/home.spec.ts`, Playwright fixture
      sites `mainActivity` / `mainActivityEmpty`, CI and
      harness pins (plan T1).
- [x] T8. `REQ-HEAT-001` … `REQ-HEAT-010`. Run the full
      local verification suite and record results in
      [status](status.md).
