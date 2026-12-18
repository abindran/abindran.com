import { describe, expect, test } from "vitest";
import { readRepoFile } from "../helpers.ts";

describe("search", () => {
  test("[REQ-READ-005] the search page posts to itself and names the empty copy", () => {
    const source = readRepoFile("apps/blog/src/pages/search.astro");
    expect(source).toContain('method="get"');
    expect(source).toContain('action="/search/"');
    expect(source).toContain('name="q"');
    expect(source).toContain("/pagefind/pagefind-ui.js");
    expect(source).toContain("No matching entries.");
  });
});
