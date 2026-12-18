import { expect, test } from "@playwright/test";
import { siteUrl } from "../fixtures.ts";

test(
  "the view count appears only for a 200 response",
  { tag: "@REQ-ANA-002" },
  async ({ page }) => {
    const origin = siteUrl("blogFixtures");
    await page.route("**/api/views/", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ count: 3 }),
      });
    });
    await page.goto(`${origin}/posts/fixture-post/`);
    await expect(page.locator("[data-view-count]")).toHaveText("3 views");
    await page.unroute("**/api/views/");
    for (const status of [503, 204]) {
      await page.route("**/api/views/", async (route) => {
        await route.fulfill({ status, body: status === 204 ? "" : "no" });
      });
      await page.goto(`${origin}/posts/fixture-post/`);
      await expect(page.locator("[data-view-count]")).toBeHidden();
      await expect(
        page.getByRole("heading", { name: "Fixture post" }),
      ).toBeVisible();
      await page.unroute("**/api/views/");
    }
    await page.route("**/api/views/", (route) => route.abort());
    await page.goto(`${origin}/posts/fixture-post/`);
    await expect(page.locator("[data-view-count]")).toBeHidden();
  },
);
