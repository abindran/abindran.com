import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test, vi } from "vitest";
import {
  formatFinding,
  listFiles,
  main,
  maskMarkdownCode,
  scan,
  scanText,
} from "../../scripts/design/check-values.ts";
import {
  captureOutput,
  readRepoFile,
  readRepoJson,
  useTempDirs,
} from "../helpers.ts";

function reasons(file: string, text: string): string[] {
  return scanText(file, text).map((finding) => finding.reason);
}

const STYLE_ELEMENT = "style element";
const INLINE_ATTRIBUTE = "inline style attribute";
const SCRIPT_STYLE = "inline style set from script";
const ARBITRARY = "Tailwind arbitrary spacing, radius, or breakpoint value";
const MEDIA = "literal width media query";

const tempDir = useTempDirs();

describe("lint:design-values", () => {
  test("[REQ-HAR-003] an .astro file with a <style> block fails", () => {
    expect(
      reasons(
        "a.astro",
        "<main></main>\n<style>\n  main { color: red; }\n</style>\n",
      ),
    ).toEqual([STYLE_ELEMENT]);
    expect(reasons("a.html", "<STYLE media=x></STYLE>")).toEqual([
      STYLE_ELEMENT,
    ]);
    expect(reasons("a.astro", "<styles></styles>")).toEqual([]);
  });

  test("[REQ-HAR-003] a style= or style: attribute in markup fails", () => {
    expect(reasons("a.astro", '<div style="margin: 0"></div>')).toEqual([
      INLINE_ATTRIBUTE,
    ]);
    expect(
      reasons("a.astro", "<div class:list={x} style={{ a: 1 }}></div>"),
    ).toEqual([INLINE_ATTRIBUTE]);
    expect(reasons("a.astro", "<div\n  style:color={x}></div>")).toEqual([
      INLINE_ATTRIBUTE,
    ]);
    expect(reasons("a.astro", "<p>Use a good style = taste</p>")).toEqual([]);
  });

  test("[REQ-HAR-003] .style. access, .style[ and .style = assignment, and setAttribute('style' fail", () => {
    expect(reasons("a.ts", "el.style.color = x;")).toEqual([SCRIPT_STYLE]);
    expect(reasons("a.ts", "el.style['color'] = x;")).toEqual([SCRIPT_STYLE]);
    expect(reasons("a.ts", "el.style = x;")).toEqual([SCRIPT_STYLE]);
    expect(reasons("a.ts", 'el.setAttribute("style", x);')).toEqual([
      SCRIPT_STYLE,
    ]);
    expect(reasons("a.ts", "el.setAttribute('style', x);")).toEqual([
      SCRIPT_STYLE,
    ]);
    expect(reasons("a.ts", "el.setAttribute(`style`, x);")).toEqual([
      SCRIPT_STYLE,
    ]);
    expect(reasons("a.ts", "if (el.style == x) {}")).toEqual([]);
  });

  test("[REQ-HAR-003] an x.style.css file name passes", () => {
    expect(reasons("a.ts", 'import "./x.style.css";')).toEqual([]);
  });

  test("[REQ-HAR-003] Tailwind arbitrary spacing, radius, and breakpoint values fail, including scroll-m-[ and scroll-p-[", () => {
    for (const className of [
      "p-[16px]",
      "px-[1rem]",
      "-mt-[2px]",
      "scroll-m-[4px]",
      "scroll-p-[4px]",
      "gap-[3px]",
      "gap-x-[3px]",
      "space-y-[3px]",
      "inset-[1px]",
      "top-[1px]",
      "rounded-[4px]",
      "rounded-t-lg-[4px]",
      "min-[640px]:flex",
      "max-[640px]:flex",
    ]) {
      expect(reasons("a.astro", `<div class="${className}"></div>`)).toEqual([
        ARBITRARY,
      ]);
    }
    expect(reasons("a.ts", "const c = `p-[2px]`;")).toEqual([ARBITRARY]);
    expect(reasons("a.astro", '<div class="md:p-[2px]"></div>')).toEqual([
      ARBITRARY,
    ]);
    expect(
      reasons("a.astro", '<div class="p-4 bg-[url(x)] w-[2px]"></div>'),
    ).toEqual([]);
  });

  test("[REQ-HAR-003] a literal (min-width: 640px) fails and a screens-based query passes", () => {
    expect(reasons("a.ts", "matchMedia('(min-width: 640px)');")).toEqual([
      MEDIA,
    ]);
    expect(reasons("a.ts", "matchMedia('( max-device-width:.5em)');")).toEqual([
      MEDIA,
    ]);
    expect(
      reasons("a.ts", "matchMedia(`(min-width: ${theme.screens.md})`);"),
    ).toEqual([]);
  });

  test("[REQ-HAR-003] in .md and .mdx, text inside a fenced block or an inline code span passes and outside it fails", () => {
    const markdown = [
      "# Post",
      "",
      "```html",
      '<div style="x"></div>',
      "<style></style>",
      "```",
      "",
      "Use `p-[16px]` or ``a `style=` b`` inline.",
      "",
      "~~~~",
      "p-[1px]",
      "~~~",
      "still code <style>",
      "~~~~",
      "",
      "Outside <style> here.",
    ].join("\n");
    for (const file of ["post.md", "post.mdx"]) {
      expect(scanText(file, markdown)).toEqual([
        { file, line: 16, column: 9, reason: STYLE_ELEMENT },
      ]);
    }
    expect(scanText("page.astro", markdown).length).toBeGreaterThan(1);
  });

  test("[REQ-HAR-003] masking keeps line and column positions and handles unmatched backticks and info strings with backticks", () => {
    const text = "a `b` c\n```js\nx\n```\nd ``e` f\n``` not`fence\n<style>";
    const masked = maskMarkdownCode(text);
    expect(masked.length).toBe(text.length);
    expect(masked.split("\n").map((line) => line.length)).toEqual(
      text.split("\n").map((line) => line.length),
    );
    expect(masked.split("\n")[0]).toBe("a     c");
    expect(masked.split("\n")[1]).toBe("     ");
    expect(masked.split("\n")[4]).toBe("d ``e` f");
    expect(masked.split("\n")[5]).toBe("``` not`fence");
    expect(scanText("x.md", text)).toEqual([
      { file: "x.md", line: 7, column: 1, reason: STYLE_ELEMENT },
    ]);
    const unclosed = "```\nopen fence <style>";
    expect(maskMarkdownCode(unclosed)).toBe(unclosed.replace(/[^\n]/g, " "));
    const span = "``` b ` c ```";
    expect(maskMarkdownCode(`a ${span} d`)).toBe(
      `a ${" ".repeat(span.length)} d`,
    );
  });

  test("[REQ-HAR-003] output lines match lint:design-values: <file>:<line>:<column>: <reason>", () => {
    const [finding] = scanText(
      "apps/main/src/pages/index.astro",
      "\n  <style>",
    );
    expect(finding).toBeDefined();
    if (finding !== undefined) {
      expect(formatFinding(finding)).toBe(
        "lint:design-values: apps/main/src/pages/index.astro:2:3: style element",
      );
    }
  });

  test("[REQ-HAR-003] the scan reads apps/*/src files with the scanned extensions and reports each finding", () => {
    const root = tempDir();
    mkdirSync(join(root, "apps/main/src/pages"), { recursive: true });
    mkdirSync(join(root, "apps/blog/src"), { recursive: true });
    mkdirSync(join(root, "apps/empty"), { recursive: true });
    writeFileSync(join(root, "apps/README"), "");
    writeFileSync(
      join(root, "apps/main/src/pages/index.astro"),
      "<style></style>\n",
    );
    writeFileSync(join(root, "apps/main/src/pages/ok.ts"), "export {};\n");
    writeFileSync(join(root, "apps/main/src/x.css"), "<style>\n");
    writeFileSync(join(root, "apps/blog/src/post.MD"), "`<style>`\n");
    expect(listFiles(root)).toEqual([
      "apps/blog/src/post.MD",
      "apps/main/src/pages/index.astro",
      "apps/main/src/pages/ok.ts",
    ]);
    expect(scan(root)).toEqual([
      {
        file: "apps/main/src/pages/index.astro",
        line: 1,
        column: 1,
        reason: STYLE_ELEMENT,
      },
    ]);
    expect(listFiles(join(root, "nothing"))).toEqual([]);
  });

  test("[REQ-HAR-003] the command line exits 1 with one line per finding and 0 on a clean tree", () => {
    const root = tempDir();
    mkdirSync(join(root, "apps/main/src"), { recursive: true });
    writeFileSync(join(root, "apps/main/src/a.astro"), "<p>ok</p>\n");
    const cwd = vi.spyOn(process, "cwd").mockReturnValue(root);
    try {
      const clean = captureOutput(() => main());
      expect(clean.result).toBe(0);
      expect(clean.stderr).toBe("");
      writeFileSync(
        join(root, "apps/main/src/a.astro"),
        "<p style='x'>ok</p>\n",
      );
      const dirty = captureOutput(() => main());
      expect(dirty.result).toBe(1);
      expect(dirty.stderr).toBe(
        "lint:design-values: apps/main/src/a.astro:1:4: inline style attribute\n",
      );
    } finally {
      cwd.mockRestore();
    }
  });

  test("[REQ-HAR-003] the repository apps pass the scan", () => {
    expect(scan(process.cwd())).toEqual([]);
  });

  test("[REQ-DES-001] the OG generator source has no hard-coded color literal", () => {
    const source = readRepoFile("scripts/og/generate.ts");
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/rgb\(|hsl\(/);
    const tokens = readRepoJson<{ color: Record<string, string> }>(
      "SDD/design/tokens/tokens.json",
    );
    expect(Object.keys(tokens.color).length).toBeGreaterThan(0);
  });

  test("[REQ-MAIN-011] apps/main styles use generated tokens only", () => {
    const theme = readRepoFile("apps/main/src/styles/theme.css");
    expect(theme).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(theme).not.toMatch(/rgb\(|hsl\(/);
    expect(theme).not.toMatch(/var\(--[^)]+,\s*[^)]+\)/);
    expect(theme).toContain("var(--spacing-content)");
    expect(theme).toContain("var(--spacing-touch)");
    expect(theme).toContain("var(--font-family-sans)");
    expect(
      scan(process.cwd()).filter((finding) =>
        finding.file.startsWith("apps/main/"),
      ),
    ).toEqual([]);
  });

  test("[REQ-HEAT-009] Activity styles use only owner heatmap tokens for cell fills and no hard-coded colors", () => {
    const css = readRepoFile("apps/main/src/styles/activity.css");
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/rgba?\(|hsla?\(/);
    expect(css).not.toMatch(/var\(--[^)]+,\s*[^)]+\)/);
    const fills = [...css.matchAll(/\.activity-grid > span[^{]*\{([^}]*)\}/g)]
      .map((match) => /background-color:\s*([^;]+);/.exec(match[1] ?? "")?.[1])
      .filter((value): value is string => value !== undefined);
    expect(fills.length).toBeGreaterThanOrEqual(15);
    for (const fill of fills) {
      expect(fill).toMatch(/^var\(--color-(dark-)?heatmap-[0-4]\)$/);
    }
    for (const level of [0, 1, 2, 3, 4]) {
      expect(css).toContain(`var(--color-heatmap-${String(level)})`);
      expect(css).toContain(`var(--color-dark-heatmap-${String(level)})`);
    }
    expect(css).toContain(':root[data-theme="dark"] .activity-grid > span');
    expect(css).toContain("@media (prefers-color-scheme: dark)");
    expect(css).toContain("min-height: var(--spacing-touch)");
    const tokens = readRepoJson<{ color: Record<string, string> }>(
      "SDD/design/tokens/tokens.json",
    );
    expect(tokens.color).toMatchObject({
      "heatmap-0": "#ebedf0",
      "heatmap-1": "#9be9a8",
      "heatmap-2": "#40c463",
      "heatmap-3": "#30a14e",
      "heatmap-4": "#216e39",
      "dark-heatmap-0": "#161b22",
      "dark-heatmap-1": "#0e4429",
      "dark-heatmap-2": "#006d32",
      "dark-heatmap-3": "#26a641",
      "dark-heatmap-4": "#39d353",
    });
    const generated = readRepoFile(
      "packages/design-tokens/generated/tokens.css",
    );
    expect(generated).toContain("--color-heatmap-0:");
    expect(generated).toContain("--color-dark-heatmap-4:");
    const component = readRepoFile("apps/main/src/components/Activity.astro");
    expect(component).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgb\(|hsl\(/);
  });
});
