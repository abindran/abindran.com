import { describe, expect, test } from "vitest";
import { importRepoModule } from "../helpers.ts";

interface SitemapModule {
  readonly pagePath: (file: string) => string | null;
  readonly pagePaths: (files: readonly string[]) => string[];
  readonly sitemapXml: (site: URL, paths: readonly string[]) => string;
}

const APPS = ["main", "blog"] as const;

async function load(app: string): Promise<SitemapModule> {
  return importRepoModule<SitemapModule>(
    `apps/${app}/src/pages/sitemap.xml.ts`,
  );
}

describe.each(APPS)("apps/%s sitemap", (app) => {
  test(`[REQ-HAR-001] ${app}: page files map to trailing-slash page paths`, async () => {
    const { pagePath } = await load(app);
    expect(pagePath("./index.astro")).toBe("/");
    expect(pagePath("./about.astro")).toBe("/about/");
    expect(pagePath("./about/index.astro")).toBe("/about/");
    expect(pagePath("./a/b/c.astro")).toBe("/a/b/c/");
  });

  test(`[REQ-HAR-001] ${app}: the page filter excludes 404.astro, [param] paths, and _-prefixed files and folders`, async () => {
    const { pagePath } = await load(app);
    expect(pagePath("./404.astro")).toBeNull();
    expect(pagePath("./posts/[slug].astro")).toBeNull();
    expect(pagePath("./[lang]/index.astro")).toBeNull();
    expect(pagePath("./_draft.astro")).toBeNull();
    expect(pagePath("./_partials/card.astro")).toBeNull();
    expect(pagePath("./notes/_hidden/index.astro")).toBeNull();
  });

  test(`[REQ-HAR-001] ${app}: page paths are unique and sorted, and the XML is a sitemap urlset under the site`, async () => {
    const { pagePaths, sitemapXml } = await load(app);
    const paths = pagePaths([
      "./b.astro",
      "./index.astro",
      "./a/index.astro",
      "./a.astro",
      "./404.astro",
    ]);
    expect(paths).toEqual(["/", "/a/", "/b/"]);
    expect(sitemapXml(new URL("https://example.test"), paths)).toBe(
      [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        "  <url>",
        "    <loc>https://example.test/</loc>",
        "  </url>",
        "  <url>",
        "    <loc>https://example.test/a/</loc>",
        "  </url>",
        "  <url>",
        "    <loc>https://example.test/b/</loc>",
        "  </url>",
        "</urlset>",
        "",
      ].join("\n"),
    );
  });
});
