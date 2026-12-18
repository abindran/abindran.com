import { expect, test } from "@playwright/test";
import { siteUrl } from "../fixtures.ts";

test(
  "the fixture homepage lists the series, post, and note under the bio",
  { tag: "@REQ-BLOG-001" },
  async ({ page }, testInfo) => {
    await page.goto(`${siteUrl("blogFixtures")}/`);
    await expect(page.getByText("Fixture intro bio.")).toBeVisible();
    const items = page.locator("ol > li");
    await expect(items).toHaveCount(3);
    await expect(items.nth(0)).toContainText("Series");
    await expect(items.nth(0)).toContainText("Fixture series");
    await expect(items.nth(0)).toContainText("3 chapters");
    await expect(items.nth(0)).toContainText("2026-12-18");
    await expect(items.nth(1)).toContainText("Fixture post");
    await expect(items.nth(2)).toContainText("Fixture note");
    await expect(page.getByText("Fixture draft")).toHaveCount(0);
    const path = testInfo.outputPath("feed.png");
    await page.screenshot({ fullPage: true, path });
    await testInfo.attach("feed", { path, contentType: "image/png" });
  },
);
