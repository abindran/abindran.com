import { expect, test } from "@playwright/test";
import { withKeystaticLock } from "./keystatic-lock.ts";

const cms = "http://127.0.0.1:4814/keystatic/";

async function openPreviews(page: import("@playwright/test").Page) {
  const drawer = page.getByRole("region", { name: "Previews", exact: true });
  await drawer.locator("summary").click();
  return drawer;
}

test(
  "the preview drawer lists seven platforms with counts and canonical URLs",
  { tag: "@REQ-XPOST-001" },
  async ({ page }, testInfo) => {
    await withKeystaticLock(async () => {
      const slug = `wave-b-preview-${testInfo.project.name}`;
      await page.goto(`${cms}collection/posts/create/`);
      await page.getByLabel("Title").fill(slug);
      const slugField = page.getByLabel("Slug");
      if ((await slugField.count()) > 0) {
        await slugField.fill(slug);
      }
      const drawer = await openPreviews(page);
      await page.getByLabel("Companion").fill("x".repeat(40));
      await expect(drawer.getByText("Dev.to")).toBeVisible();
      await expect(drawer.getByText("Hashnode")).toBeVisible();
      await expect(drawer.getByText("Medium")).toBeVisible();
      await expect(drawer.getByText("X")).toBeVisible();
      await expect(drawer.getByText("LinkedIn")).toBeVisible();
      await expect(drawer.getByText("Bluesky")).toBeVisible();
      await expect(drawer.getByText("Reddit")).toBeVisible();
      await expect(drawer.getByText("40/280")).toBeVisible();
      await expect(drawer.locator('[data-platform="x"] button')).toHaveText(
        "Post",
      );
      await expect(
        drawer.locator('[data-platform="medium"] button'),
      ).toHaveText("Copy");
      const canonical = `https://blog.abindran.com/posts/${slug}/`;
      for (const platform of [
        "devto",
        "hashnode",
        "medium",
        "x",
        "linkedin",
        "bluesky",
        "reddit",
      ]) {
        await expect(
          drawer.locator(`[data-platform="${platform}"]`),
        ).toContainText(canonical);
      }
      const fitted = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(fitted.scroll).toBeLessThanOrEqual(fitted.client);
      const path = testInfo.outputPath("preview.png");
      await page.screenshot({ fullPage: true, path });
      await testInfo.attach("preview", { path, contentType: "image/png" });
    });
  },
);

test(
  "Dev.to without secrets returns copy text and leaves Hashnode unchanged",
  { tag: "@REQ-XPOST-002" },
  async ({ page }, testInfo) => {
    await withKeystaticLock(async () => {
      const slug = `wave-b-devto-${testInfo.project.name}`;
      await page.goto(`${cms}collection/posts/create/`);
      await page.getByLabel("Title").fill(slug);
      await openPreviews(page);
      await page.getByLabel("Companion").fill("x".repeat(40));
      const hashnode = page.locator(
        '[data-platform="hashnode"] [data-result="hashnode"]',
      );
      const before = await hashnode.textContent();
      await page.locator('[data-platform="devto"] button').click();
      await expect(
        page.locator('[data-platform="devto"] [data-result="devto"]'),
      ).not.toHaveText("");
      await expect(hashnode).toHaveText(before ?? "");
    });
  },
);

test(
  "companion platforms resolve independently",
  { tag: ["@REQ-XPOST-003", "@REQ-XAUTH-002"] },
  async ({ page }, testInfo) => {
    await withKeystaticLock(async () => {
      const slug = `wave-b-social-${testInfo.project.name}`;
      await page.goto(`${cms}collection/posts/create/`);
      await page.getByLabel("Title").fill(slug);
      await openPreviews(page);
      await page.getByLabel("Companion").fill("Companion for social.");
      await page.locator('[data-platform="x"] button').click();
      await page.locator('[data-platform="bluesky"] button').click();
      await expect(
        page.locator('[data-platform="x"] [data-result="x"]'),
      ).not.toHaveText("");
      await expect(
        page.locator('[data-platform="bluesky"] [data-result="bluesky"]'),
      ).not.toHaveText("");
      const xText = await page
        .locator('[data-platform="x"] [data-result="x"]')
        .textContent();
      const blueskyText = await page
        .locator('[data-platform="bluesky"] [data-result="bluesky"]')
        .textContent();
      expect(xText).toContain("https://blog.abindran.com/posts/");
      expect(blueskyText).toContain("https://blog.abindran.com/posts/");
    });
  },
);
