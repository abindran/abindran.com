import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { parseActivityConfig } from "../../apps/main/src/lib/activity-config.ts";
import {
  assembleActivityModel,
  buildActivityModel,
} from "../../apps/main/src/lib/activity-model.ts";
import { loadActivitySnapshot } from "../../apps/main/src/lib/activity-snapshot.ts";
import { ROOT } from "../helpers.ts";

const EMPTY = join(ROOT, "tests/fixtures/main-activity-empty");

function emptyModel() {
  return buildActivityModel({
    snapshotPath: join(EMPTY, "activity-snapshot.json"),
    configPath: join(EMPTY, "activity-config.json"),
    blogRoot: join(EMPTY, "blog-content"),
  });
}

describe("activity degrade", () => {
  test("[REQ-HEAT-010] with LeetCode and HTB unavailable, All equals Blog and nothing throws", () => {
    const model = emptyModel();
    expect(model.available).toEqual({ leetcode: false, htb: false });
    expect(model.views.all.counts).toEqual(model.views.blog.counts);
    expect(model.views.all.counts).toEqual({ "2026-12-21": 1 });
    expect(model.views.all.metrics).toEqual(model.views.blog.metrics);
    expect(model.views.leetcode.counts).toEqual({});
    expect(model.views.leetcode.metrics).toEqual({ streak: 0, activeDays: 0 });
    expect(model.views.htb.metrics).toEqual({ streak: 0, activeDays: 0 });
    const cell = model.cells.find((item) => item.date === "2026-12-21");
    expect(cell?.detail).toBe("2026-12-21: 1 total (Blog 1)");
  });

  test("[REQ-HEAT-010] unconfigured and unavailable sources show clear unavailable copy on their own views only", () => {
    const model = emptyModel();
    expect(model.views.leetcode.note).toBe(
      "LeetCode activity is unavailable. No LeetCode username is configured.",
    );
    expect(model.views.htb.note).toBe(
      "Hack The Box activity is unavailable. No Hack The Box profile is configured.",
    );
    expect(model.views.all.note).toBe("");
    expect(model.views.blog.note).toBe("");
    const snapshot = loadActivitySnapshot(
      join(EMPTY, "activity-snapshot.json"),
    );
    const configured = assembleActivityModel(
      snapshot,
      parseActivityConfig({ leetcodeUsername: "u", htbUserId: "1" }, "c"),
      {},
    );
    expect(configured.views.leetcode.note).toBe(
      "LeetCode activity is unavailable right now.",
    );
    expect(configured.views.htb.note).toBe(
      "Hack The Box activity is unavailable right now.",
    );
  });

  test("[REQ-HEAT-010] unavailable sources contribute zero even if stale days remain, and limited HTB history is noted", () => {
    const snapshot = loadActivitySnapshot(
      join(EMPTY, "activity-snapshot.json"),
    );
    const config = parseActivityConfig(
      { leetcodeUsername: "", htbUserId: "" },
      "c",
    );
    const stale = assembleActivityModel(
      {
        ...snapshot,
        leetcode: { ...snapshot.leetcode, days: { "2026-12-21": 4 } },
        htb: { ...snapshot.htb, days: { "2026-12-21": 4 } },
      },
      config,
      {},
    );
    expect(stale.views.all.counts).toEqual({});
    expect(stale.payload.days).toEqual({ leetcode: {}, blog: {}, htb: {} });
    const limited = assembleActivityModel(
      {
        ...snapshot,
        htb: {
          available: true,
          limitedHistory: true,
          days: { "2026-12-20": 1 },
        },
      },
      config,
      {},
    );
    expect(limited.views.htb.note).toBe(
      "Hack The Box history is limited. Older days show as empty.",
    );
    expect(limited.cells).toHaveLength(364);
    expect(limited.views.htb.counts).toEqual({ "2026-12-20": 1 });
  });
});
