import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { latestPosts } from "../../apps/main/src/lib/latest-posts.ts";
import { readRepoFile, useTempDirs } from "../helpers.ts";

const FIXTURES = join(process.cwd(), "tests/fixtures/blog-content");
const tempDir = useTempDirs();

describe("main latest posts", () => {
  test("[REQ-MAIN-004] at most three feed cards keep blog order and paths", () => {
    const cards = latestPosts(FIXTURES);
    expect(cards).toHaveLength(3);
    expect(cards.map((card) => card.title)).toEqual([
      "Fixture series",
      "Fixture post",
      "Fixture note",
    ]);
    expect(cards.map((card) => card.path)).toEqual([
      "/series/fixture-series/",
      "/posts/fixture-post/",
      "/notes/fixture-note/",
    ]);
    const source = readRepoFile("apps/main/src/components/LatestPosts.astro");
    expect(source).toContain("https://blog.abindran.com");
    expect(source).not.toContain("card.chapters");
  });

  test("[REQ-MAIN-004] an empty blog root shows the Abindran Blog empty state", () => {
    const root = tempDir();
    for (const name of ["posts", "notes", "series", "chapters"]) {
      mkdirSync(join(root, name), { recursive: true });
    }
    expect(latestPosts(root)).toEqual([]);
    const source = readRepoFile("apps/main/src/components/LatestPosts.astro");
    expect(source).toContain("No published Abindran Blog entries yet.");
    expect(source).toContain('href="https://blog.abindran.com/"');
    expect(source).toContain(">Abindran Blog</a>");
  });
});
