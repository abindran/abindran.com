import { describe, expect, test } from "vitest";
import { readRepoFile } from "../helpers.ts";

describe("main home", () => {
  test("[REQ-MAIN-001] the homepage composes four sections after the header", () => {
    const page = readRepoFile("apps/main/src/pages/index.astro");
    expect(page).toContain("<PageHeader");
    expect(page).toContain("<Hero");
    expect(page).toContain("<Projects");
    expect(page).toContain("<LatestPosts");
    expect(page).toContain("<Connect");
    const heroAt = page.indexOf("<Hero");
    const projectsAt = page.indexOf("<Projects");
    const latestAt = page.indexOf("<LatestPosts");
    const connectAt = page.indexOf("<Connect");
    expect(heroAt).toBeGreaterThan(-1);
    expect(projectsAt).toBeGreaterThan(heroAt);
    expect(latestAt).toBeGreaterThan(projectsAt);
    expect(connectAt).toBeGreaterThan(latestAt);
    const header = readRepoFile("apps/main/src/components/PageHeader.astro");
    expect(header).toContain('href="https://blog.abindran.com"');
    expect(header).toContain(">Blog</a>");
    const latest = readRepoFile("apps/main/src/components/LatestPosts.astro");
    expect(latest).toContain("Latest from Abindran Blog");
  });
});
