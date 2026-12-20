import { expect, test } from "@playwright/test";
import { siteUrl } from "../fixtures.ts";

test.use({ colorScheme: "dark" });

test(
  "the theme toggle persists light mode across a reload",
  { tag: "@REQ-READ-006" },
  async ({ page }) => {
    await page.goto(`${siteUrl("blogFixtures")}/`);
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.+/);
    const toggle = page.getByRole("button", { name: "Use light mode" });
    await expect(toggle.locator('[data-theme-icon="sun"]')).toBeVisible();
    await expect(toggle.locator('[data-theme-icon="moon"]')).toBeHidden();
    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("theme")))
      .toBe("light");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    const lightToggle = page.getByRole("button", { name: "Use dark mode" });
    await expect(lightToggle.locator('[data-theme-icon="moon"]')).toBeVisible();
    await expect(lightToggle.locator('[data-theme-icon="sun"]')).toBeHidden();
    await lightToggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator(".feed-title").first()).toHaveCSS(
      "color",
      "rgb(241, 245, 249)",
    );
    await expect(page.locator(".field input")).toHaveCSS(
      "background-color",
      "rgb(11, 15, 25)",
    );
    await expect(page.locator(".site-footer a").first()).toHaveCSS(
      "color",
      "rgb(148, 163, 184)",
    );
  },
);
