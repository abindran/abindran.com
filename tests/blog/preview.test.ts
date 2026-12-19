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
    expect(cms).toContain('aria-label="Tags"');
    expect(cms).toContain("tagsFromForm()");
    expect(cms).toContain('leaf.includes("/")');
    expect(cms).toContain("bodyLimit: 10000");
    expect(cms).toContain('platform.kind === "companion"');
    expect(cms).toContain("clearPlatformResults");
    expect(cms).toContain("syncResultsScope");
    expect(cms).toContain("bumpResultsGeneration");
    expect(cms).toContain("resultStillCurrent");
    expect(cms).toContain("requestGeneration");
    expect(cms).toContain('companionField.value = ""');
    expect(cms).toContain("isEntryEditorPath");
    expect(cms).toContain('dataset.cmsField = "platform"');
    expect(cms).toContain('dataset.cmsField = "count"');
    expect(cms).toContain('dataset.cmsField = "url"');
    expect(cms).toContain('dataset.cmsField = "actions"');
    expect(cms).toContain('dataset.cmsDrawer = "previews"');
    expect(cms).toContain('createElement("details")');
    expect(cms).toContain('createElement("summary")');
  });

  test("[REQ-XPOST-001] LinkedIn over-limit uses the companion plus canonical payload", () => {
    const short = previewRows({
      collection: "posts",
      slug: "fixture-post",
      title: "Fixture post",
      companion: "x".repeat(2990),
    });
    const linkedin = short.find((row) => row.platform === "linkedin");
    expect(linkedin?.overLimit).toBe(true);
    expect(linkedin?.countLabel).toBe("2990/3000");
  });

  test("[REQ-XPOST-001] Reddit over-limit covers title 300 and body 10000", () => {
    const titleOver = previewRows({
      collection: "posts",
      slug: "fixture-post",
      title: "t".repeat(301),
      companion: "",
      body: "ok",
    });
    expect(titleOver.find((row) => row.platform === "reddit")?.overLimit).toBe(
      true,
    );
    const bodyOver = previewRows({
      collection: "posts",
      slug: "fixture-post",
      title: "ok",
      companion: "",
      body: "b".repeat(10001),
    });
    expect(bodyOver.find((row) => row.platform === "reddit")?.overLimit).toBe(
      true,
    );
    const ok = previewRows({
      collection: "posts",
      slug: "fixture-post",
      title: "ok",
      companion: "",
      body: "b".repeat(10000),
    });
    expect(ok.find((row) => row.platform === "reddit")?.overLimit).toBe(false);
  });
});
