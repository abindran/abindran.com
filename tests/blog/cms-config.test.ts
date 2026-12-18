import { describe, expect, test } from "vitest";
import { readRepoFile } from "../helpers.ts";

describe("cms config", () => {
  test("[REQ-CMS-001] Keystatic storage is local in dev and GitHub otherwise", () => {
    const source = readRepoFile("apps/blog/keystatic.config.ts");
    expect(source).toContain('kind: "local"');
    expect(source).toContain('kind: "github"');
    expect(source).toContain("abindran/abindran.com");
    expect(source).toContain('label: "Posts"');
    expect(source).toContain('label: "Notes"');
    expect(source).toContain('label: "Series"');
    expect(source).toContain('label: "Chapters"');
    expect(source).toContain("fields.mdx");
    const manifest = readRepoFile("apps/blog/public/cms.webmanifest");
    expect(manifest).toContain("blog.abindran.com CMS");
    expect(manifest).not.toContain("theme_color");
    expect(manifest).not.toContain("background_color");
  });
});
