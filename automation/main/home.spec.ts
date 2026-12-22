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
      "@REQ-HEAT-001",
    ],
  },
  async ({ page }, testInfo) => {
    const response = await page.goto(`${siteUrl("main")}/`);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle("abindran.com");
    const blogLink = page.locator('nav a[href="https://blog.abindran.com"]');
    await expect(blogLink).toHaveCount(1);
    await expect(blogLink).toHaveText("Blog");
    const hero = page.locator("section.home-hero");
    await expect(hero.getByRole("heading", { level: 2 })).toHaveText(
      "abindran",
    );
    await expect(
      page.getByRole("heading", { name: "Featured projects" }),
    ).toBeVisible();
    const projects = page.locator(
      'section[aria-labelledby="home-projects-heading"]',
    );
    await expect(
      projects
        .getByText("No featured projects yet.")
        .or(projects.locator(".feed-item").first()),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Latest from Abindran Blog" }),
    ).toBeVisible();
    const latest = page.locator(
      'section[aria-labelledby="home-latest-heading"]',
    );
    await expect(
      latest
        .getByText("No published Abindran Blog entries yet.")
        .or(latest.locator(".feed-item").first()),
    ).toBeVisible();
    await expect(
      page
        .getByRole("link", { name: "Abindran Blog" })
        .or(latest.locator('a[href^="https://blog.abindran.com/"]').first()),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "Activity" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Connect" })).toBeVisible();
    const connect = page.locator(
      'section[aria-labelledby="home-connect-heading"]',
    );
    await expect(
      connect
        .getByText("No social or contact links yet.")
        .or(connect.locator(".connect-list a").first()),
    ).toBeVisible();
    const order = await page.evaluate(() => {
      const hero = document.querySelector("section.home-hero");
      const projects = document.querySelector(
        'section[aria-labelledby="home-projects-heading"]',
      );
      const latest = document.querySelector(
        'section[aria-labelledby="home-latest-heading"]',
      );
      const activity = document.querySelector(
        'section[aria-labelledby="home-activity-heading"]',
      );
      const connectSection = document.querySelector(
        'section[aria-labelledby="home-connect-heading"]',
      );
      if (!hero || !projects || !latest || !activity || !connectSection) {
        return "missing";
      }
      const before = Node.DOCUMENT_POSITION_FOLLOWING;
      if ((hero.compareDocumentPosition(projects) & before) === 0) {
        return "projects";
      }
      if ((projects.compareDocumentPosition(latest) & before) === 0) {
        return "latest";
      }
      if ((latest.compareDocumentPosition(activity) & before) === 0) {
        return "activity";
      }
      if ((activity.compareDocumentPosition(connectSection) & before) === 0) {
        return "connect";
      }
      return "ok";
    });
    expect(order).toBe("ok");
    await expect(page.locator('a[href=""]')).toHaveCount(0);
    const path = testInfo.outputPath("main-home.png");
    await page.screenshot({ fullPage: true, path });
    await testInfo.attach("main-home", { path, contentType: "image/png" });
  },
);
