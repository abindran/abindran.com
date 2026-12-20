import { expect, test } from "@playwright/test";
import { siteUrl } from "../fixtures.ts";

test(
  "both homepages share Person and link the blog RSS feed",
  { tag: ["@REQ-BLOG-004", "@REQ-BRAND-001", "@REQ-MAIN-009"] },
  async ({ page }) => {
    for (const [url, origin] of [
      [`${siteUrl("main")}/`, "https://abindran.com"],
      [`${siteUrl("blog")}/`, "https://blog.abindran.com"],
    ] as const) {
      await page.goto(url);
      const html = await page.content();
      expect(html).toContain(
        'title="Abindran Blog" href="https://blog.abindran.com/rss.xml"',
      );
      const json = JSON.parse(
        (await page
          .locator('script[type="application/ld+json"]')
          .textContent()) ?? "{}",
      ) as { "@graph": { "@type": string; name?: string; url?: string }[] };
      const person = json["@graph"].find((node) => node["@type"] === "Person");
      const website = json["@graph"].find(
        (node) => node["@type"] === "WebSite",
      );
      expect(person?.name).toBe("abindran");
      expect(person?.url).toBe("https://abindran.com/");
      expect(website?.url).toBe(origin);
      if (origin === "https://blog.abindran.com") {
        expect(website?.name).toBe("Abindran Blog");
      }
    }
    await page.goto(`${siteUrl("main")}/`);
    await expect(page).toHaveTitle("abindran.com");
    await expect(
      page.getByRole("link", { name: "Blog", exact: true }),
    ).toHaveAttribute("href", "https://blog.abindran.com");
  },
);
