import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { loadEntries } from "../../apps/blog/src/lib/entries.ts";
import {
  badgeFor,
  generateOg,
  main,
  ogPages,
  ogSvg,
  rasterize,
  tokenPaint,
  truncateTitle,
} from "../../scripts/og/generate.ts";
import { ROOT, readRepoFile } from "../helpers.ts";

describe("og images", () => {
  test("[REQ-SEO-001] [REQ-DES-001] the generator has no color literal and repeats the same bytes", () => {
    const source = readRepoFile("scripts/og/generate.ts");
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/rgb\(|hsl\(/);
    const empty = tokenPaint({ color: {}, fontFamily: {} });
    expect(empty).toEqual({ background: null, text: null, fontFile: null });
    const svg = ogSvg(
      "blog.abindran.com",
      "blog.abindran.com",
      1200,
      630,
      empty,
    );
    expect(svg).not.toMatch(/\bfill=/);
    const first = rasterize(svg);
    const second = rasterize(svg);
    expect(Buffer.from(first).equals(Buffer.from(second))).toBe(true);
    expect(first.length).toBeLessThanOrEqual(200 * 1024);
    expect(truncateTitle("x".repeat(81))).toHaveLength(83);
    expect(truncateTitle("short")).toBe("short");
    const written = generateOg("blog");
    const home = written.find((file) => file.endsWith("home.png"));
    expect(home).toBeDefined();
    const bytes = readFileSync(home ?? "");
    expect(bytes.readUInt32BE(16)).toBe(1200);
    expect(bytes.readUInt32BE(20)).toBe(630);
    const paintedTokens = tokenPaint({
      color: { background: "token-bg", text: "token-fg" },
      fontFamily: {
        body: "fonts/body.woff2",
        remote: "https://example.test/a.woff2",
      },
    });
    expect(paintedTokens.fontFile).toBe("fonts/body.woff2");
    const painted = ogSvg("Title & Co", "Post", 1200, 630, paintedTokens);
    expect(painted).toContain('fill="token-fg"');
    expect(painted).toContain("token-bg");
    const pages = ogPages(
      "blog",
      loadEntries(join(ROOT, "tests/fixtures/blog-content")),
    );
    expect(pages.some((page) => page.badge === "Post")).toBe(true);
    expect(pages.some((page) => page.badge === "Note")).toBe(true);
    expect(pages.some((page) => page.badge === "Series")).toBe(true);
    expect(pages.some((page) => page.badge === "Chapter")).toBe(true);
    expect(ogPages("main", []).map((page) => page.path)).toEqual(["/"]);
    expect(main(join(ROOT, "apps/main"))).toBe(0);
    expect(() => main(join(ROOT, "apps"))).toThrow(/unknown app/);
    expect(badgeFor("/newsletter/check-email/", "blog.abindran.com")).toBe(
      "blog.abindran.com",
    );
    expect(badgeFor("/series/fixture-series/", "blog.abindran.com")).toBe(
      "Series",
    );
  });
});
