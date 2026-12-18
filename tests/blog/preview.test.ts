import { describe, expect, test } from "vitest";
import { previewRows } from "../../apps/blog/src/cms/preview-rows.ts";
import { readRepoFile } from "../helpers.ts";

describe("preview drawer", () => {
  test("[REQ-XPOST-001] seven platforms show counts, buttons, and the canonical URL", () => {
    const rows = previewRows({
      collection: "posts",
      slug: "fixture-post",
      title: "Fixture post",
      companion: "x".repeat(40),
    });
    expect(rows).toHaveLength(7);
    expect(rows.map((row) => row.platform)).toEqual([
      "devto",
      "hashnode",
      "medium",
      "x",
      "linkedin",
      "bluesky",
      "reddit",
    ]);
    const x = rows.find((row) => row.platform === "x");
    const medium = rows.find((row) => row.platform === "medium");
    expect(x?.countLabel).toBe("40/280");
    expect(x?.button).toBe("Post");
    expect(medium?.button).toBe("Copy");
    for (const row of rows) {
      expect(row.canonical).toBe(
        "https://blog.abindran.com/posts/fixture-post/",
      );
    }
    const cms = readRepoFile("apps/blog/public/cms.js");
    expect(cms).toContain('aria-label", "Previews"');
    expect(cms).toContain("Over the limit");
    expect(cms).toContain("/api/distribute/");
    expect(cms).toContain("Intl.Segmenter");
  });
});
