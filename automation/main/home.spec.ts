import { expect, test } from "@playwright/test";
import { siteUrl } from "../fixtures.ts";

test(
  "main home page serves the built output with a Blog link to blog.abindran.com",
  {
    tag: [
      "@REQ-HAR-001",
      "@REQ-HAR-006",
      "@REQ-HAR-007",
      "@REQ-MAIN-001",
      "@REQ-MAIN-002",
      "@REQ-MAIN-003",
      "@REQ-MAIN-004",
      "@REQ-MAIN-005",
    ],
  },
  async ({ page }, testInfo) => {
    const response = await page.goto(`${siteUrl("main")}/`);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle("abindran.com");
    const blogLink = page.locator('nav a[href="https://blog.abindran.com"]');
    await expect(blogLink).toHaveCount(1);
    await expect(blogLink).toHaveText("Blog");
    await expect(page.getByRole("heading", { level: 2 }).nth(0)).toHaveText(
      "abindran",
    );
    await expect(
      page.getByRole("heading", { name: "Featured projects" }),
    ).toBeVisible();
    await expect(page.getByText("No featured projects yet.")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Latest from Abindran Blog" }),
    ).toBeVisible();
    await expect(
      page.getByText("No published Abindran Blog entries yet."),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Abindran Blog" }),
    ).toHaveAttribute("href", "https://blog.abindran.com/");
    await expect(page.getByRole("heading", { name: "Connect" })).toBeVisible();
    await expect(
      page.getByText("No social or contact links yet."),
    ).toBeVisible();
    await expect(page.locator('a[href=""]')).toHaveCount(0);
    const path = testInfo.outputPath("main-home.png");
    await page.screenshot({ fullPage: true, path });
    await testInfo.attach("main-home", { path, contentType: "image/png" });
  },
);
