import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  computedStreak,
  viewMetrics,
  windowActiveDays,
  type ActivitySources,
} from "../../apps/main/src/lib/activity-merge.ts";
import { buildActivityModel } from "../../apps/main/src/lib/activity-model.ts";
import { ROOT } from "../helpers.ts";

const FILLED = join(ROOT, "tests/fixtures/main-activity");

function sources(overrides: Partial<ActivitySources>): ActivitySources {
  return {
    windowEnd: "2026-12-21",
    leetcode: { available: false, streak: 0, totalActiveDays: 0, days: {} },
    htb: { available: false, limitedHistory: false, days: {} },
    blog: {},
    ...overrides,
  };
}

describe("activity metrics", () => {
  test("[REQ-HEAT-007] three consecutive Blog days ending on windowEnd give streak 3", () => {
    const blog = {
      "2026-12-19": 1,
      "2026-12-20": 2,
      "2026-12-21": 1,
      "2026-01-01": 1,
    };
    expect(computedStreak(blog, "2026-12-21")).toBe(3);
    expect(windowActiveDays(blog, "2026-12-21")).toBe(4);
    expect(viewMetrics(sources({ blog }), "blog")).toEqual({
      streak: 3,
      activeDays: 4,
    });
  });

  test("[REQ-HEAT-007] an inactive windowEnd gives streak 0 and days outside the window do not count", () => {
    expect(computedStreak({ "2026-12-20": 1 }, "2026-12-21")).toBe(0);
    expect(
      windowActiveDays({ "2025-12-27": 1, "2026-12-22": 1 }, "2026-12-21"),
    ).toBe(0);
    expect(computedStreak({ "2025-12-28": 1 }, "2025-12-28")).toBe(1);
  });

  test("[REQ-HEAT-007] LeetCode uses the snapshot streak 12 and totalActiveDays rather than a recomputed value", () => {
    const leetcode = {
      available: true,
      streak: 12,
      totalActiveDays: 40,
      days: { "2026-12-01": 1 },
    };
    expect(viewMetrics(sources({ leetcode }), "leetcode")).toEqual({
      streak: 12,
      activeDays: 40,
    });
  });

  test("[REQ-HEAT-007] [REQ-HEAT-005] unavailable LeetCode with non-empty days gives streak 0 and activeDays 0", () => {
    const leetcode = {
      available: false,
      streak: 12,
      totalActiveDays: 40,
      days: { "2026-12-21": 3, "2026-12-01": 1 },
    };
    expect(viewMetrics(sources({ leetcode }), "leetcode")).toEqual({
      streak: 0,
      activeDays: 0,
    });
  });

  test("[REQ-HEAT-007] HTB metrics are computed when available and zero when unavailable; All is computed on cumulative counts", () => {
    const htb = {
      available: true,
      limitedHistory: false,
      days: { "2026-12-21": 2, "2026-12-20": 1 },
    };
    expect(viewMetrics(sources({ htb }), "htb")).toEqual({
      streak: 2,
      activeDays: 2,
    });
    expect(
      viewMetrics(sources({ htb: { ...htb, available: false } }), "htb"),
    ).toEqual({ streak: 0, activeDays: 0 });
    expect(
      viewMetrics(sources({ htb, blog: { "2026-12-19": 1 } }), "all"),
    ).toEqual({ streak: 3, activeDays: 3 });
  });

  test("[REQ-HEAT-007] the filled fixture model exposes per-view metrics", () => {
    const model = buildActivityModel({
      snapshotPath: join(FILLED, "activity-snapshot.json"),
      configPath: join(FILLED, "activity-config.json"),
      blogRoot: join(FILLED, "blog-content"),
    });
    expect(model.views.leetcode.metrics).toEqual({
      streak: 12,
      activeDays: 40,
    });
    expect(model.views.blog.metrics).toEqual({ streak: 3, activeDays: 4 });
    expect(model.views.all.metrics).toEqual({ streak: 3, activeDays: 6 });
    expect(model.views.htb.metrics).toEqual({ streak: 0, activeDays: 0 });
    expect(model.payload.views.leetcode.metrics.streak).toBe(12);
  });
});
