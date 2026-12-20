import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { evaluateReport, formatFailure } from "../../scripts/seo/rules.ts";
import type { SeoReport, SiteReport } from "../../scripts/seo/rules.ts";
import { SITES } from "../fixtures.ts";
import { crawlSite } from "./crawl.ts";

test(
  "both built sites pass every SEO rule",
  { tag: ["@REQ-HAR-010", "@REQ-SEO-003", "@REQ-MAIN-008", "@REQ-MAIN-010"] },
  async ({ page, request }) => {
    const sites = [SITES.main, SITES.blog];
    const reports: SiteReport[] = [];
    for (const site of sites) {
      reports.push(await crawlSite(page, request, site, sites));
    }
    const report: SeoReport = {
      origins: sites.map((site) => site.origin),
      sites: reports,
    };
    const failures = evaluateReport(report);
    mkdirSync("test-results/seo", { recursive: true });
    writeFileSync(
      "test-results/seo/seo-report.json",
      `${JSON.stringify({ report, failures }, null, 2)}\n`,
    );
    const lines = failures.map(formatFailure);
    for (const line of lines) {
      process.stderr.write(`${line}\n`);
    }
    expect(lines).toEqual([]);
  },
);
