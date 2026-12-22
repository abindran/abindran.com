import { join } from "node:path";
import { afterEach, describe, expect, test, vi } from "vitest";
import { blogActivity } from "../../apps/main/src/lib/activity-blog.ts";
import { loadActivityConfig } from "../../apps/main/src/lib/activity-config.ts";
import { buildActivityModel } from "../../apps/main/src/lib/activity-model.ts";
import { loadActivitySnapshot } from "../../apps/main/src/lib/activity-snapshot.ts";
import { ROOT, readRepoFile } from "../helpers.ts";

const FILLED = join(ROOT, "tests/fixtures/main-activity");
const BUILD_FILES = [
  "apps/main/src/lib/activity-config.ts",
  "apps/main/src/lib/activity-snapshot.ts",
  "apps/main/src/lib/activity-window.ts",
  "apps/main/src/lib/activity-intensity.ts",
  "apps/main/src/lib/activity-merge.ts",
  "apps/main/src/lib/activity-blog.ts",
  "apps/main/src/lib/activity-model.ts",
  "apps/main/src/components/Activity.astro",
  "apps/main/src/scripts/activity-heatmap.ts",
  "apps/main/src/pages/index.astro",
  "apps/main/package.json",
];

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("activity build network", () => {
  test("[REQ-HEAT-003] [REQ-HEAT-005] Activity build helpers make zero fetch calls", () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    loadActivityConfig(join(FILLED, "activity-config.json"));
    const snapshot = loadActivitySnapshot(
      join(FILLED, "activity-snapshot.json"),
    );
    blogActivity(snapshot.windowEnd, join(FILLED, "blog-content"));
    buildActivityModel({
      snapshotPath: join(FILLED, "activity-snapshot.json"),
      configPath: join(FILLED, "activity-config.json"),
      blogRoot: join(FILLED, "blog-content"),
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  test("[REQ-HEAT-003] [REQ-HEAT-005] build and client sources never name upstream hosts, fetch, or HTB_APP_TOKEN", () => {
    for (const file of BUILD_FILES) {
      const source = readRepoFile(file);
      expect(source, file).not.toMatch(/leetcode\.com|hackthebox\.com/);
      expect(source, file).not.toMatch(
        /\bfetch\(|XMLHttpRequest|HTB_APP_TOKEN/,
      );
      expect(source, file).not.toContain("activity:snapshot");
    }
  });
});
