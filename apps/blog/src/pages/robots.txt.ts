import type { APIRoute } from "astro";

/**
 * Builds the blog `robots.txt` body.
 *
 * @param site - The production site URL from `astro.config.mjs`.
 * @returns The `robots.txt` text with LF line endings and a trailing newline.
 */
export function robotsTxt(site: URL): string {
  return `User-agent: *\nAllow: /\nDisallow: /keystatic\nDisallow: /api\nSitemap: ${new URL("/sitemap.xml", site).href}\n`;
}

/**
 * Static `robots.txt` endpoint.
 */
export const GET: APIRoute = ({ site }) => {
  if (site === undefined) {
    throw new Error("robots.txt: site is not configured");
  }
  return new Response(robotsTxt(site), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
