import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  breakdownEntries,
  dayDetail,
  mergeDay,
  viewCounts,
  type ActivitySources,
} from "../../apps/main/src/lib/activity-merge.ts";
import { buildActivityModel } from "../../apps/main/src/lib/activity-model.ts";
import { ROOT } from "../helpers.ts";

const FILLED = join(ROOT, "tests/fixtures/main-activity");

const SOURCES: ActivitySources = {
  windowEnd: "2026-12-21",
  leetcode: {
    available: true,
    streak: 12,
    totalActiveDays: 40,
    days: { "2026-12-14": 2 },
  },
  htb: { available: false, limitedHistory: false, days: { "2026-12-14": 5 } },
  blog: { "2026-12-14": 1 },
};

describe("activity merge", () => {
  test("[REQ-HEAT-006] LeetCode 2 plus Blog 1 with HTB unavailable combines to 3 with a LeetCode and Blog breakdown", () => {
    const merged = mergeDay(SOURCES, "2026-12-14");
    expect(merged).toEqual({ leetcode: 2, blog: 1, htb: 0, total: 3 });
    expect(breakdownEntries(merged, { leetcode: true, htb: false })).toEqual([
      { label: "LeetCode", count: 2 },
      { label: "Blog", count: 1 },
    ]);
    expect(
      dayDetail("2026-12-14", "all", merged, { leetcode: true, htb: false }),
    ).toBe("2026-12-14: 3 total (LeetCode 2, Blog 1)");
    expect(viewCounts(SOURCES, "all")).toEqual({ "2026-12-14": 3 });
    expect(viewCounts(SOURCES, "htb")).toEqual({});
  });

  test("[REQ-HEAT-006] the breakdown always lists Blog, lists available sources at zero, and omits unavailable zero sources", () => {
    const zero = { leetcode: 0, blog: 0, htb: 0, total: 0 };
    expect(breakdownEntries(zero, { leetcode: false, htb: false })).toEqual([
      { label: "Blog", count: 0 },
    ]);
    expect(breakdownEntries(zero, { leetcode: true, htb: true })).toEqual([
      { label: "LeetCode", count: 0 },
      { label: "Blog", count: 0 },
      { label: "Hack The Box", count: 0 },
    ]);
    expect(
      breakdownEntries(
        { leetcode: 1, blog: 0, htb: 2, total: 3 },
        { leetcode: false, htb: false },
      ),
    ).toEqual([
      { label: "LeetCode", count: 1 },
      { label: "Blog", count: 0 },
      { label: "Hack The Box", count: 2 },
    ]);
    expect(
      dayDetail(
        "2026-12-14",
        "htb",
        { leetcode: 0, blog: 0, htb: 2, total: 2 },
        { leetcode: false, htb: true },
      ),
    ).toBe("2026-12-14: Hack The Box 2");
  });

  test("[REQ-HEAT-006] the filled fixture model renders combined count 3 and its breakdown for the default All view", () => {
    const model = buildActivityModel({
      snapshotPath: join(FILLED, "activity-snapshot.json"),
      configPath: join(FILLED, "activity-config.json"),
      blogRoot: join(FILLED, "blog-content"),
    });
    const cell = model.cells.find((item) => item.date === "2026-12-14");
    expect(cell?.level).toBe(2);
    expect(cell?.detail).toBe("2026-12-14: 3 total (LeetCode 2, Blog 1)");
    expect(model.views.all.counts["2026-12-14"]).toBe(3);
    expect(model.payload.days.leetcode["351"]).toBe(2);
    expect(model.payload.days.blog["351"]).toBe(1);
    expect(model.payload.days.htb).toEqual({});
  });
});
