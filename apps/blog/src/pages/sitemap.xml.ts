import type { APIRoute } from "astro";
import { contentPaths, loadEntries } from "../lib/entries.ts";

/**
 * Maps a page file from `import.meta.glob('./**\/*.astro')` to its page
 * path, or returns `null` when Astro does not route that file.
 *
 * @param file - A glob key such as `./index.astro` or `./a/b.astro`.
 * @returns The page path that ends in `/`, or `null` for `404.astro`,
 * dynamic `[param]` files, and `_`-prefixed files or folders.
 */
export function pagePath(file: string): string | null {
  const relative = file.replace(/^\.\//, "");
  if (relative === "404.astro" || relative.includes("[")) {
    return null;
  }
  const segments = relative.replace(/\.astro$/, "").split("/");
  if (segments.some((segment) => segment.startsWith("_"))) {
    return null;
  }
  if (segments.at(-1) === "index") {
    segments.pop();
  }
  return segments.length === 0 ? "/" : `/${segments.join("/")}/`;
}

/**
 * Lists the sorted, unique page paths for a set of page files.
 *
 * @param files - Glob keys of `.astro` page files.
 * @returns Page paths in code-point order.
 */
export function pagePaths(files: readonly string[]): string[] {
  const paths = new Set<string>();
  for (const file of files) {
    const path = pagePath(file);
    if (path !== null) {
      paths.add(path);
    }
  }
  return [...paths].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/**
 * Renders sitemap XML for page paths under a site origin.
 *
 * @param site - The production site URL.
 * @param paths - Page paths from {@link pagePaths}.
 * @returns A `urlset` document with one `loc` per page.
 */
export function sitemapXml(site: URL, paths: readonly string[]): string {
  const urls = paths
    .map(
      (path) =>
        `  <url>\n    <loc>${escapeXml(new URL(path, site).href)}</loc>\n  </url>\n`,
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}</urlset>\n`;
}

/**
 * Static `sitemap.xml` endpoint.
 */
export const GET: APIRoute = ({ site }) => {
  if (site === undefined) {
    throw new Error("sitemap.xml: site is not configured");
  }
  const files = Object.keys(import.meta.glob("./**/*.astro"));
  const paths = [
    ...new Set([...pagePaths(files), ...contentPaths(loadEntries())]),
  ].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return new Response(sitemapXml(site, paths), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
