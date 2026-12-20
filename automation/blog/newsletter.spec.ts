import { expect, test } from "@playwright/test";
import { siteUrl } from "../fixtures.ts";

test(
  "a failed signup tells the reader to try again",
  { tag: "@REQ-NWS-001" },
  async ({ page }) => {
    await page.route("**/api/newsletter/subscribe/", (route) => route.abort());
    await page.goto(`${siteUrl("blogFixtures")}/`);
    await page.getByLabel("Email").fill("reader@example.com");
    await page.getByRole("button", { name: "Subscribe" }).click();
    await expect(page.locator("[aria-live='polite']")).toHaveText(
      "The signup could not be sent. Try again later.",
    );
  },
);

test(
  "the fixture homepage subscribe form posts to the newsletter API",
  { tag: "@REQ-BRAND-001" },
  async ({ page }) => {
    await page.goto(`${siteUrl("blogFixtures")}/`);
    await expect(
      page.locator('form[action="/api/newsletter/subscribe/"]'),
    ).toHaveCount(1);
  },
);
