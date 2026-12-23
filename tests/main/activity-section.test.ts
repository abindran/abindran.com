import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  DEFAULT_VIEW,
  VIEW_OPTIONS,
  buildActivityModel,
} from "../../apps/main/src/lib/activity-model.ts";
import { ACTIVITY_VIEWS } from "../../apps/main/src/lib/activity-merge.ts";
import { ROOT, readRepoFile } from "../helpers.ts";

const FILLED = join(ROOT, "tests/fixtures/main-activity");

describe("activity section", () => {
  test("[REQ-HEAT-001] the switcher lists All, LeetCode, Blog, Hack The Box with All (Cumulative) as the default", () => {
    expect(VIEW_OPTIONS).toEqual([
      { view: "all", label: "All", accessibleName: "All (Cumulative)" },
      { view: "leetcode", label: "LeetCode", accessibleName: "LeetCode" },
      { view: "blog", label: "Blog", accessibleName: "Blog" },
      { view: "htb", label: "Hack The Box", accessibleName: "Hack The Box" },
    ]);
    expect(DEFAULT_VIEW).toBe("all");
    expect(ACTIVITY_VIEWS).toEqual(["all", "leetcode", "blog", "htb"]);
  });

  test("[REQ-HEAT-001] the model embeds all four views for client switching", () => {
    const model = buildActivityModel({
      snapshotPath: join(FILLED, "activity-snapshot.json"),
      configPath: join(FILLED, "activity-config.json"),
      blogRoot: join(FILLED, "blog-content"),
    });
    expect(model.defaultView).toBe("all");
    expect(Object.keys(model.views)).toEqual([...ACTIVITY_VIEWS]);
    expect(Object.keys(model.payload.views)).toEqual([...ACTIVITY_VIEWS]);
    expect(model.windowEnd).toBe("2026-12-21");
    expect(model.startWeekSunday).toBe("2025-12-28");
  });

  test("[REQ-HEAT-001] the homepage renders Activity after Latest posts and before Connect", () => {
    const page = readRepoFile("apps/main/src/pages/index.astro");
    const latestAt = page.indexOf("<LatestPosts");
    const activityAt = page.indexOf("<Activity");
    const connectAt = page.indexOf("<Connect");
    expect(activityAt).toBeGreaterThan(latestAt);
    expect(connectAt).toBeGreaterThan(activityAt);
    const component = readRepoFile("apps/main/src/components/Activity.astro");
    expect(component).toContain('aria-labelledby="home-activity-heading"');
    expect(component).toContain('<h2 id="home-activity-heading">Activity</h2>');
    expect(readRepoFile("apps/main/src/layouts/BaseLayout.astro")).toContain(
      'import "../styles/activity.css";',
    );
  });
});
