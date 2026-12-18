import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { evaluateReport, formatFailure } from "../../scripts/seo/rules.ts";
import type { SeoReport } from "../../scripts/seo/rules.ts";
import { SITES } from "../fixtures.ts";
import { crawlSite } from "./crawl.ts";

test(
  "the fixture blog passes OG, JSON-LD, RSS, and lab budgets",
  { tag: ["@REQ-SEO-001", "@REQ-SEO-002", "@REQ-SEO-003"] },
  async ({ page, request }) => {
    const site = SITES.blogFixtures;
    const report = await crawlSite(page, request, site, [site], {
      homepageHtmlLimit: 80 * 1024,
    });
    const collected: SeoReport = {
      origins: [site.origin],
      sites: [report],
    };
    const failures = evaluateReport(collected);
    mkdirSync("test-results/seo", { recursive: true });
    writeFileSync(
      "test-results/seo/fixture-report.json",
      `${JSON.stringify({ report, failures }, null, 2)}\n`,
    );
    const lines = failures.map(formatFailure);
    for (const line of lines) {
      process.stderr.write(`${line}\n`);
    }
    expect(lines).toEqual([]);
    const post = report.pages.find(
      (entry) => entry.path === "/posts/fixture-post/",
    );
    expect(post?.canonicals).toEqual([
      "https://blog.abindran.com/posts/fixture-post/",
    ]);
    expect(
      report.sitemap.parse?.urls
        .flat()
        .some((loc) => loc.endsWith("/posts/fixture-post/")),
    ).toBe(true);
    expect(
      report.sitemap.parse?.urls
        .flat()
        .some((loc) => loc.includes("fixture-draft")),
    ).toBe(false);
    expect(report.robots.body).toContain("Disallow: /keystatic");
    expect(report.robots.body).toContain("Disallow: /api");
    expect(report.rss?.body).toContain(
      "https://blog.abindran.com/posts/fixture-post/",
    );
  },
);
