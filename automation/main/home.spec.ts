import { expect, test } from "@playwright/test";
import { siteUrl } from "../fixtures.ts";

test(
  "main home page serves the built output with a Blog link to blog.abindran.com",
  { tag: ["@REQ-HAR-001", "@REQ-HAR-006", "@REQ-HAR-007"] },
  async ({ page }, testInfo) => {
    const response = await page.goto(`${siteUrl("main")}/`);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle("abindran.com");
    const blogLink = page.locator('nav a[href="https://blog.abindran.com"]');
    await expect(blogLink).toHaveCount(1);
    await expect(blogLink).toHaveText("Blog");
    const path = testInfo.outputPath("main-home.png");
    await page.screenshot({ fullPage: true, path });
    await testInfo.attach("main-home", { path, contentType: "image/png" });
  },
);
