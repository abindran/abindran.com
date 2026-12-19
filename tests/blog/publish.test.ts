import { describe, expect, test } from "vitest";
import { readRepoFile } from "../helpers.ts";

describe("publish", () => {
  test("[REQ-CMS-003] local mode reports Saved locally and there is no confirm call", () => {
    const source = readRepoFile("apps/blog/public/cms.js");
    expect(source).toContain("Saved locally.");
    expect(source).toContain("Publishing…");
    expect(source).toContain("Publish failed.");
    expect(source).toContain("Committed.");
    expect(source).toContain("await activateSave(save)");
    expect(source).toContain("save ignored");
    expect(source).not.toContain("window.confirm");
    const config = readRepoFile("apps/blog/keystatic.config.ts");
    expect(config).toContain('kind: "github"');
  });
});
