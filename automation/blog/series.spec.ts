import { expect, test } from "@playwright/test";
import { siteUrl } from "../fixtures.ts";

test(
  "series index, landing order, and chapter neighbors",
  { tag: "@REQ-BLOG-003" },
  async ({ page }) => {
    const origin = siteUrl("blogFixtures");
    await page.goto(`${origin}/series/`);
    await expect(
      page.getByRole("link", { name: "Fixture series" }),
    ).toHaveAttribute("href", "/series/fixture-series/");
    await page.goto(`${origin}/series/fixture-series/`);
    const links = page.locator("ol a");
    await expect(links).toHaveText(["Part one", "Part two", "Part three"]);
    await page.goto(`${origin}/series/fixture-series/part-two/`);
    await expect(page.getByRole("link", { name: "Previous" })).toHaveAttribute(
      "href",
      "/series/fixture-series/part-one/",
    );
    await expect(page.getByRole("link", { name: "Next" })).toHaveAttribute(
      "href",
      "/series/fixture-series/part-three/",
    );
    await expect(
      page
        .getByRole("navigation", { name: "Chapter" })
        .getByRole("link", { name: "Series" }),
    ).toHaveAttribute("href", "/series/fixture-series/");
  },
);
