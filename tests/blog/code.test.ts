import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { readRepoFile } from "../helpers.ts";

describe("code", () => {
  test("[REQ-READ-001] the fixture fence names fixture.ts and the expressive theme input has no hex", () => {
    const source = readFileSync(
      "tests/fixtures/blog-content/posts/fixture-post.mdx",
      "utf8",
    );
    expect(source).toContain('title="fixture.ts" {1,3}');
    const config = readRepoFile("apps/blog/astro.config.mjs");
    expect(config).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(config).toContain("currentColor");
    expect(config).toContain("transparent");
  });
});
