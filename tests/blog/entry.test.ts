import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { loadEntries } from "../../apps/blog/src/lib/entries.ts";
import { readingLabel } from "../../apps/blog/src/lib/reading.ts";
import { ROOT } from "../helpers.ts";

const entries = loadEntries(join(ROOT, "tests/fixtures/blog-content"));

describe("entries", () => {
  test("[REQ-BLOG-002] the fixture post, note, and chapter keep their dates and the draft stays a draft", () => {
    const post = entries.find((entry) => entry.slug === "fixture-post");
    const note = entries.find((entry) => entry.slug === "fixture-note");
    const chapter = entries.find((entry) => entry.slug === "part-two");
    const draft = entries.find((entry) => entry.slug === "fixture-draft");
    expect(post).toMatchObject({
      publishedAt: "2026-12-01",
      updatedAt: "2026-12-02",
      tags: ["linux", "systems"],
    });
    expect(readingLabel(post?.body ?? "")).toBe("1 min read");
    expect(note).toMatchObject({ kind: "note", publishedAt: "2026-11-02" });
    expect(chapter).toMatchObject({
      kind: "chapter",
      order: 2,
      title: "Part two",
    });
    expect(draft?.draft).toBe(true);
  });
});
