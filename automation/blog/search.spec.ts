import { expect, test } from "@playwright/test";
import { siteUrl } from "../fixtures.ts";

test(
  "search finds a published post and reports an unknown query",
  { tag: "@REQ-READ-005" },
  async ({ page }) => {
    const origin = siteUrl("blogFixtures");
    await page.goto(`${origin}/search/`);
    await page.getByLabel("Search").fill("Fixture post");
    await page.getByRole("button", { name: "Search" }).click();
    const result = page.getByRole("link", { name: "Fixture post" });
    await expect(result).toHaveAttribute("href", /\/posts\/fixture-post\/?/);
    await expect(page.getByText("Post", { exact: true }).first()).toBeVisible();
    await page.goto(`${origin}/search/?q=zzzz-no-such-entry`);
    await expect(page.getByText("No matching entries.")).toBeVisible();
  },
);
