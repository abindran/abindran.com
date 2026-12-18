import { expect, test } from "@playwright/test";
import { evaluateReport, formatFailure } from "../../scripts/seo/rules.ts";
import { SITES } from "../fixtures.ts";
import { crawlSite } from "./crawl.ts";

test(
  "the crawler and rules report the fixture site's known broken page exactly",
  { tag: "@REQ-HAR-010" },
  async ({ page, request }) => {
    const site = SITES.fixture;
    const report = await crawlSite(page, request, site, [site]);
    const failures = evaluateReport({
      origins: [site.origin],
      sites: [report],
    });
    expect(failures.map(formatFailure)).toEqual([
      `SEO_LINK_BROKEN fixture / ${site.origin}/missing/ returned 404`,
    ]);
    const requested = report.requests.map((record) => record.url);
    expect(requested).toContain(`${site.origin}/`);
    const locs = (report.sitemap.parse?.urls ?? []).flat();
    expect(locs).toEqual([`${site.origin}/`, `${site.origin}/orphan/`]);
    for (const loc of locs) {
      expect(requested).toContain(loc);
    }
    expect(report.pages.map((entry) => entry.path).sort()).toEqual([
      "/",
      "/orphan/",
    ]);
  },
);
