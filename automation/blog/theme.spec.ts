import { expect, test } from "@playwright/test";
import { siteUrl } from "../fixtures.ts";

test.use({ colorScheme: "dark" });

test(
  "the theme toggle persists light mode across a reload",
  { tag: "@REQ-READ-006" },
  async ({ page }) => {
    await page.goto(`${siteUrl("blogFixtures")}/`);
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.+/);
    await page.getByRole("button", { name: "Use light mode" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("theme")))
      .toBe("light");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  },
);
