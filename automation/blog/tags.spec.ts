import { expect, test } from "@playwright/test";
import { siteUrl } from "../fixtures.ts";

test(
  "the tag index counts linux as 3 and lists entries in feed order",
  { tag: "@REQ-READ-004" },
  async ({ page }) => {
    const origin = siteUrl("blogFixtures");
    await page.goto(`${origin}/tags/`);
    const linux = page.locator("li", {
      has: page.getByRole("link", { name: "linux" }),
    });
    await expect(linux).toContainText("3");
    await page.goto(`${origin}/tags/linux/`);
    await expect(page.locator("ol > li")).toHaveText([
      /Fixture series/,
      /Fixture post/,
      /Fixture note/,
    ]);
  },
);
