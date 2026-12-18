import { expect, test } from "@playwright/test";
import { siteUrl } from "../fixtures.ts";

const origin = siteUrl("blogFixtures");

test(
  "published posts, notes, and chapters render and drafts are absent",
  { tag: "@REQ-BLOG-002" },
  async ({ page, request }) => {
    await page.goto(`${origin}/posts/fixture-post/`);
    await expect(
      page.getByRole("heading", { name: "Fixture post" }),
    ).toBeVisible();
    await expect(page.getByText("Post", { exact: true })).toBeVisible();
    await expect(page.locator("time").nth(0)).toHaveText("2026-12-01");
    await expect(page.locator("time").nth(1)).toHaveText("2026-12-02");
    await expect(page.getByText("1 min read")).toBeVisible();
    await expect(page.getByRole("link", { name: "linux" })).toHaveAttribute(
      "href",
      "/tags/linux/",
    );
    await expect(page.getByRole("link", { name: "systems" })).toHaveAttribute(
      "href",
      "/tags/systems/",
    );
    await page.goto(`${origin}/notes/fixture-note/`);
    await expect(page.getByText("Note", { exact: true })).toBeVisible();
    await expect(page.getByText("2026-11-02")).toBeVisible();
    await page.goto(`${origin}/series/fixture-series/part-two/`);
    await expect(page.getByText("Part 2")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Part two" })).toBeVisible();
    await expect(page.getByText("1 min read")).toBeVisible();
    expect((await request.get(`${origin}/posts/fixture-draft/`)).status()).toBe(
      404,
    );
  },
);

test(
  "a fenced block shows its title, highlights, and copies the raw text",
  { tag: "@REQ-READ-001" },
  async ({ page, context }) => {
    await context
      .grantPermissions(["clipboard-read", "clipboard-write"])
      .catch(() => undefined);
    await page.addInitScript(() => {
      const clipboard = navigator.clipboard;
      let last = "";
      const write = clipboard.writeText.bind(clipboard);
      const read = clipboard.readText.bind(clipboard);
      Object.defineProperty(clipboard, "writeText", {
        configurable: true,
        value: (text: string) => {
          last = text;
          return write(text).catch(() => undefined);
        },
      });
      Object.defineProperty(clipboard, "readText", {
        configurable: true,
        value: () => read().catch(() => last),
      });
    });
    await page.goto(`${origin}/posts/fixture-post/`);
    await expect(page.getByText("fixture.ts")).toBeVisible();
    const lines = page.locator(".ec-line");
    await expect(lines.nth(0)).toHaveClass(/highlight/);
    await expect(lines.nth(1)).not.toHaveClass(/highlight/);
    await expect(lines.nth(2)).toHaveClass(/highlight/);
    const copy = page.getByRole("button", { name: "Copy" });
    await copy.click();
    await expect(page.locator(".expressive-code .feedback")).toHaveText(
      /Copied/,
    );
    const copied = await page.evaluate(async () =>
      navigator.clipboard.readText(),
    );
    expect(copied).toContain("const a = 1;");
    expect(copied).toContain("const c = 3;");
  },
);

test(
  "math is MathML and the page ships no KaTeX script",
  { tag: "@REQ-READ-002" },
  async ({ page }) => {
    await page.goto(`${origin}/posts/fixture-post/`);
    const html = await page.content();
    expect(html).toContain("<math");
    expect(html).toContain("1+1");
    expect(html).toContain("2+2");
    expect(html).not.toMatch(/katex.*\.(?:css|js)/i);
  },
);

test(
  "diagrams render or fall back without widening the page",
  { tag: "@REQ-READ-003" },
  async ({ page }) => {
    await page.goto(`${origin}/posts/fixture-post/`);
    await expect(page.locator(".diagram svg").first()).toBeVisible();
    await expect(page.getByText("Diagram failed to render.")).toBeVisible();
    await expect(page.locator(".diagram pre")).toContainText("not mermaid");
    await page
      .locator(".diagram svg")
      .first()
      .evaluate((element) => {
        element.setAttribute("width", "2000");
      });
    const size = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(size.scroll).toBeLessThanOrEqual(size.client);
  },
);
