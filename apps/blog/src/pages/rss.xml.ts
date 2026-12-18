import type { APIRoute } from "astro";
import { loadEntries } from "../lib/entries.ts";
import { rssXml } from "../lib/seo.ts";

/**
 * Static RSS 2.0 feed.
 */
export const GET: APIRoute = () => {
  const entries = loadEntries().filter((entry) => !entry.draft);
  const seriesTitles = new Map(
    entries
      .filter((entry) => entry.kind === "series")
      .map((entry) => [entry.slug, entry.title]),
  );
  return new Response(rssXml(entries, seriesTitles), {
    headers: { "content-type": "application/rss+xml; charset=utf-8" },
  });
};
