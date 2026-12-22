import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  blogActivity,
  blogDayCounts,
} from "../../apps/main/src/lib/activity-blog.ts";
import { buildActivityModel } from "../../apps/main/src/lib/activity-model.ts";
import { ROOT, useTempDirs } from "../helpers.ts";

const tempDir = useTempDirs();
const EMPTY = join(ROOT, "tests/fixtures/main-activity-empty");

function entry(
  root: string,
  dir: string,
  name: string,
  publishedAt: string,
  draft: boolean,
  extra = "",
): void {
  mkdirSync(join(root, dir), { recursive: true });
  writeFileSync(
    join(root, dir, `${name}.mdx`),
    `---\ntitle: ${name}\ndescription: d\npublishedAt: ${publishedAt}\ntags: []\ndraft: ${String(draft)}\n${extra}---\n\nBody.\n`,
  );
}

describe("activity blog counts", () => {
  test("[REQ-HEAT-004] three published posts and one draft on the same day count 3", () => {
    const root = tempDir();
    entry(root, "posts", "one", "2026-01-10", false);
    entry(root, "posts", "two", "2026-01-10", false);
    entry(root, "posts", "three", "2026-01-10", false);
    entry(root, "posts", "draft", "2026-01-10", true);
    expect(blogActivity("2026-12-21", root)).toEqual({ "2026-01-10": 3 });
  });

  test("[REQ-HEAT-004] notes and chapters count, series index files do not, and out-of-window days are ignored", () => {
    const root = tempDir();
    entry(root, "notes", "note", "2026-03-01", false);
    entry(
      root,
      "chapters/s",
      "part",
      "2026-03-01",
      false,
      "series: s\norder: 1\n",
    );
    entry(root, "posts", "old", "2025-12-27", false);
    entry(root, "posts", "future", "2026-12-22", false);
    mkdirSync(join(root, "series"), { recursive: true });
    writeFileSync(
      join(root, "series", "s.yaml"),
      "title: S\ndescription: d\npublishedAt: 2026-03-01\ntags: []\ndraft: false\n",
    );
    expect(blogActivity("2026-12-21", root)).toEqual({ "2026-03-01": 2 });
  });

  test("[REQ-HEAT-004] the filled fixture counts the combined-day post once despite its draft and series index", () => {
    expect(
      blogActivity(
        "2026-12-21",
        join(ROOT, "tests/fixtures/main-activity/blog-content"),
      ),
    ).toEqual({
      "2026-12-14": 1,
      "2026-12-19": 1,
      "2026-12-20": 1,
      "2026-12-21": 1,
    });
  });

  test("[REQ-HEAT-004] zero published entries in the window yields an empty map, level 0 cells, and zero Blog metrics", () => {
    expect(blogDayCounts([], "2026-12-21")).toEqual({});
    const root = tempDir();
    entry(root, "posts", "draft", "2026-12-21", true);
    const model = buildActivityModel({
      snapshotPath: join(EMPTY, "activity-snapshot.json"),
      configPath: join(EMPTY, "activity-config.json"),
      blogRoot: root,
    });
    expect(model.views.blog.counts).toEqual({});
    expect(model.views.blog.metrics).toEqual({ streak: 0, activeDays: 0 });
    expect(model.views.blog.note).toBe(
      "No published Abindran Blog entries in this window.",
    );
    expect(model.cells.every((cell) => cell.level === 0)).toBe(true);
  });
});
