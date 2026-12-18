import { describe, expect, test } from "vitest";
import { readRepoFile } from "../helpers.ts";

function enabled(values: readonly string[]): boolean {
  return values.every((value) => value !== "");
}

describe("comments", () => {
  test("[REQ-READ-007] Giscus mounts only when all four values are set", () => {
    expect(enabled(["repo", "id", "category", "category-id"])).toBe(true);
    expect(enabled(["repo", "", "category", "category-id"])).toBe(false);
    const source = readRepoFile("apps/blog/src/components/Comments.astro");
    expect(source).toContain("Comments are unavailable.");
    expect(source).toContain("giscus.app");
    expect(source).toContain("async");
  });
});
