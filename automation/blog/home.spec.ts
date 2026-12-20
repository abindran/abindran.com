import { expect, test } from "@playwright/test";
import { siteUrl } from "../fixtures.ts";

test(
  "blog home page loads from the built output",
  {
    tag: ["@REQ-HAR-001", "@REQ-HAR-006", "@REQ-HAR-007", "@REQ-BRAND-001"],
  },
  async ({ page }, testInfo) => {
    const response = await page.goto(`${siteUrl("blog")}/`);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle("Abindran Blog");
    await expect(page.locator("h1")).toHaveText("Abindran Blog");
    const path = testInfo.outputPath("blog-home.png");
    await page.screenshot({ fullPage: true, path });
    await testInfo.attach("blog-home", { path, contentType: "image/png" });
  },
);
