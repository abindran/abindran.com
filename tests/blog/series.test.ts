import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  chaptersOf,
  entryPath,
  loadEntries,
  publishedSeries,
} from "../../apps/blog/src/lib/entries.ts";
import { ROOT } from "../helpers.ts";

describe("series", () => {
  test("[REQ-BLOG-003] chapters stay in order and part 2 has both neighbors", () => {
    const entries = loadEntries(join(ROOT, "tests/fixtures/blog-content"));
    expect(publishedSeries(entries).map((entry) => entry.slug)).toEqual([
      "fixture-series",
    ]);
    const chapters = chaptersOf(entries, "fixture-series");
    expect(chapters.map((entry) => entry.title)).toEqual([
      "Part one",
      "Part two",
      "Part three",
    ]);
    const index = chapters.findIndex((entry) => entry.slug === "part-two");
    const previous = chapters[index - 1];
    const next = chapters[index + 1];
    if (previous === undefined || next === undefined) {
      throw new Error("missing neighbor");
    }
    expect(entryPath(previous)).toBe("/series/fixture-series/part-one/");
    expect(entryPath(next)).toBe("/series/fixture-series/part-three/");
  });
});
