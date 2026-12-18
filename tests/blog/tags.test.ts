import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  entriesForTag,
  loadEntries,
  tagCounts,
} from "../../apps/blog/src/lib/entries.ts";
import { ROOT } from "../helpers.ts";

describe("tags", () => {
  test("[REQ-READ-004] linux has count 3 and feed order on the tag page", () => {
    const entries = loadEntries(join(ROOT, "tests/fixtures/blog-content"));
    expect(tagCounts(entries)).toEqual([
      { tag: "linux", count: 3 },
      { tag: "systems", count: 1 },
    ]);
    expect(entriesForTag(entries, "linux").map((entry) => entry.title)).toEqual(
      ["Fixture series", "Fixture post", "Fixture note"],
    );
  });
});
