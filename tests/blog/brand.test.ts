import { describe, expect, test } from "vitest";
import { confirmationMail } from "../../apps/blog/src/lib/mail.ts";
import {
  homeDescription,
  homeGraph,
  rssXml,
} from "../../apps/blog/src/lib/seo.ts";
import { readRepoFile } from "../helpers.ts";

describe("blog display brand", () => {
  test("[REQ-BRAND-001] Abindran Blog is the display brand on Spec surfaces", () => {
    const index = readRepoFile("apps/blog/src/pages/index.astro");
    expect(index).toContain('title="Abindran Blog"');
    expect(index).toContain(
      'homeGraph(loaded, "https://blog.abindran.com", "Abindran Blog")',
    );

    const profile = { name: "abindran", bio: "", sameAs: [] as string[] };
    expect(homeDescription(profile)).toBe("Abindran Blog home page.");
    expect(homeDescription({ ...profile, bio: "A unique bio." })).toBe(
      "A unique bio.",
    );

    const graph = homeGraph(
      profile,
      "https://blog.abindran.com",
      "Abindran Blog",
    );
    const website = (
      graph["@graph"] as { "@type": string; name?: string; url?: string }[]
    ).find((node) => node["@type"] === "WebSite");
    expect(website?.name).toBe("Abindran Blog");
    expect(website?.url).toBe("https://blog.abindran.com");

    const rss = rssXml([], new Map());
    expect(rss).toContain("<title>Abindran Blog</title>");
    expect(rss).toContain("<description>Abindran Blog</description>");
    expect(rss).toContain("<link>https://blog.abindran.com/</link>");
    expect(rss).toContain('href="https://blog.abindran.com/rss.xml"');

    const blogLayout = readRepoFile("apps/blog/src/layouts/BaseLayout.astro");
    const mainLayout = readRepoFile("apps/main/src/layouts/BaseLayout.astro");
    for (const layout of [blogLayout, mainLayout]) {
      expect(layout).toContain('title="Abindran Blog"');
      expect(layout).toContain('href="https://blog.abindran.com/rss.xml"');
    }

    const keystatic = readRepoFile("apps/blog/keystatic.config.ts");
    expect(keystatic).toContain('brand: { name: "Abindran Blog" }');

    const manifest = readRepoFile("apps/blog/public/cms.webmanifest");
    expect(manifest).toContain('"name": "Abindran Blog CMS"');
    expect(manifest).toContain('"short_name": "Blog CMS"');

    const og = readRepoFile("scripts/og/generate.ts");
    expect(og).toContain('title: "Abindran Blog", badge: "Abindran Blog"');
    expect(og).toContain('ogSvg("Abindran Blog", "Blog", 512, 512, paint)');
    expect(og).toContain('badgeFor(path, "Abindran Blog")');

    const entries = readRepoFile("apps/blog/src/lib/entries.ts");
    expect(entries).toContain('"Abindran Blog"');
    expect(entries).toContain('homeDescription = "Abindran Blog home page."');

    const mail = confirmationMail("reader@example.com", "token-value");
    expect(mail.text.split("\n")[0]).toBe(
      "Confirm your subscription to Abindran Blog.",
    );
    expect(mail.text).toContain(
      "https://blog.abindran.com/api/newsletter/confirm/?token=token-value",
    );
  });
});
