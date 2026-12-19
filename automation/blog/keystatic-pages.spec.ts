import { expect, test } from "@playwright/test";

const pagesCms = "http://127.0.0.1:8788/keystatic/";

test(
  "Cloudflare Pages build serves a Keystatic HTML document on /keystatic/",
  { tag: "@REQ-CMS-001" },
  async ({ page, request }) => {
    const response = await request.get(pagesCms);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).not.toBe("[object Object]");
    expect(html).not.toContain(">[object Object]<");
    expect(html).toMatch(/<!DOCTYPE html>/i);
    expect(html).toContain("astro-island");
    expect(html).toContain('component-export="Keystatic"');
    expect(
      html.startsWith("<!DOCTYPE html>") || /<!DOCTYPE html>/i.test(html),
    ).toBe(true);
    expect(html).toMatch(
      /<head[\s\S]*href="\/cms\.[a-f0-9]+\.css"[^>]*integrity="sha384-[^"]+"[^>]*crossorigin="anonymous"[\s\S]*<\/head>/i,
    );
    expect(html).toMatch(
      /src="\/cms\.[a-f0-9]+\.js"[^>]*integrity="sha384-[^"]+"[^>]*crossorigin="anonymous"[^>]*defer/i,
    );
    expect(html.indexOf('rel="stylesheet"')).toBeGreaterThan(
      html.search(/<head\b/i),
    );
    expect(html.indexOf('href="/cms.')).toBeGreaterThan(
      html.indexOf("<!DOCTYPE html>") >= 0
        ? html.indexOf("<!DOCTYPE html>")
        : 0,
    );
    expect(html).toContain('rel="manifest" href="/cms.webmanifest"');

    await page.goto(pagesCms);
    await page.waitForLoadState("domcontentloaded");
    await expect(page.locator("astro-island")).toHaveCount(1);
    await expect(page.locator("body")).not.toHaveText("[object Object]");
  },
);
