import type { APIRequestContext, Page } from "@playwright/test";
import { normalizePath, withoutFragment } from "../../scripts/seo/rules.ts";
import type {
  FetchedText,
  PageRecord,
  RequestRecord,
  SiteReport,
  SitemapParse,
} from "../../scripts/seo/rules.ts";
import type { ServedSite } from "../fixtures.ts";

interface DomData {
  readonly titles: string[];
  readonly descriptions: (string | null)[];
  readonly canonicals: (string | null)[];
  readonly links: string[];
  readonly ids: string[];
}

interface Fetched {
  readonly record: RequestRecord;
  readonly finalUrl: string;
  readonly body: string;
}

function localOrigin(site: ServedSite): string {
  return `http://127.0.0.1:${String(site.port)}`;
}

async function parseHtml(page: Page, html: string): Promise<DomData> {
  return page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, "text/html");
    const all = (selector: string): Element[] => [
      ...doc.querySelectorAll(selector),
    ];
    return {
      titles: all("title").map((element) => element.textContent),
      descriptions: all('meta[name="description"]').map((element) =>
        element.getAttribute("content"),
      ),
      canonicals: all('link[rel~="canonical"]').map((element) =>
        element.getAttribute("href"),
      ),
      links: [
        ...all("a[href]").map((element) => element.getAttribute("href")),
        ...all("link[href]").map((element) => element.getAttribute("href")),
        ...all("script[src]").map((element) => element.getAttribute("src")),
        ...all("img[src]").map((element) => element.getAttribute("src")),
      ].filter((value): value is string => value !== null),
      ids: all("[id]").map((element) => element.id),
    };
  }, html);
}

async function parseSitemap(page: Page, xml: string): Promise<SitemapParse> {
  return page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, "application/xml");
    const root = doc.documentElement;
    if (doc.getElementsByTagName("parsererror").length > 0) {
      return { wellFormed: false, rootName: "", rootNamespace: null, urls: [] };
    }
    const children = (element: Element, name: string): Element[] =>
      [...element.children].filter((child) => child.localName === name);
    return {
      wellFormed: true,
      rootName: root.localName,
      rootNamespace: root.namespaceURI,
      urls: children(root, "url").map((url) =>
        children(url, "loc").map((loc) => loc.textContent.trim()),
      ),
    };
  }, xml);
}

/**
 * Crawls one served site and collects the report the SEO rules read.
 *
 * @param page - A Playwright page used only to run `DOMParser`.
 * @param request - A Playwright request context for every fetch.
 * @param site - The site to crawl.
 * @param sites - Every served site. A URL on any of their production origins is internal.
 * @returns The site report, with every URL in its production form.
 */
export async function crawlSite(
  page: Page,
  request: APIRequestContext,
  site: ServedSite,
  sites: readonly ServedSite[],
): Promise<SiteReport> {
  const toLocal = new Map(
    sites.map((entry) => [entry.origin, localOrigin(entry)]),
  );
  const toProduction = new Map(
    sites.map((entry) => [localOrigin(entry), entry.origin]),
  );
  const requests = new Map<string, RequestRecord>();
  const responses = new Map<string, Fetched>();

  const production = (url: URL): string => {
    const origin = toProduction.get(url.origin) ?? url.origin;
    return `${origin}${url.pathname}${url.search}${url.hash}`;
  };

  const fetchOnce = async (url: string): Promise<Fetched> => {
    const key = withoutFragment(url);
    const cached = responses.get(key);
    if (cached !== undefined) {
      return cached;
    }
    const target = new URL(key);
    const local = new URL(
      `${target.pathname}${target.search}`,
      toLocal.get(target.origin) ?? target.origin,
    );
    let fetched: Fetched;
    try {
      let response = await request.get(local.href, {
        maxRedirects: 0,
        failOnStatusCode: false,
      });
      let finalUrl = key;
      const location = response.headers()["location"];
      if (response.status() === 308 && location !== undefined) {
        const next = new URL(location, local);
        if (next.origin === local.origin) {
          response = await request.get(next.href, {
            maxRedirects: 0,
            failOnStatusCode: false,
          });
          finalUrl = production(next);
        }
      }
      const contentType = response.headers()["content-type"] ?? "";
      const body = await response.text();
      const ids = contentType.startsWith("text/html")
        ? (await parseHtml(page, body)).ids
        : null;
      fetched = {
        record: {
          url: key,
          status: response.status(),
          contentType,
          error: null,
          ids,
        },
        finalUrl,
        body,
      };
    } catch (error) {
      fetched = {
        record: {
          url: key,
          status: null,
          contentType: "",
          error: error instanceof Error ? error.message : String(error),
          ids: null,
        },
        finalUrl: key,
        body: "",
      };
    }
    responses.set(key, fetched);
    requests.set(key, fetched.record);
    return fetched;
  };

  const text = async (path: string): Promise<FetchedText> => {
    const { record, body } = await fetchOnce(`${site.origin}${path}`);
    return { status: record.status, contentType: record.contentType, body };
  };

  const robots = await text("/robots.txt");
  const sitemapText = await text("/sitemap.xml");
  const parse =
    sitemapText.status === 200
      ? await parseSitemap(page, sitemapText.body)
      : null;

  const queue: string[] = [`${site.origin}/`];
  for (const entry of parse?.urls ?? []) {
    for (const loc of entry) {
      try {
        if (new URL(loc).origin === site.origin) {
          queue.push(loc);
        }
      } catch {
        continue;
      }
    }
  }

  const pages = new Map<string, PageRecord>();
  const queued = new Set(queue.map(withoutFragment));
  while (queue.length > 0) {
    const url = queue.shift() ?? "";
    const fetched = await fetchOnce(url);
    const { record } = fetched;
    const finalUrl = new URL(fetched.finalUrl);
    if (
      record.status !== 200 ||
      !record.contentType.startsWith("text/html") ||
      finalUrl.origin !== site.origin
    ) {
      continue;
    }
    const path = normalizePath(finalUrl.pathname);
    if (pages.has(path)) {
      continue;
    }
    const dom = await parseHtml(page, fetched.body);
    const links: string[] = [];
    for (const raw of dom.links) {
      let resolved: URL;
      try {
        resolved = new URL(raw, fetched.finalUrl);
      } catch {
        continue;
      }
      const absolute = production(resolved);
      links.push(absolute);
      if (!toLocal.has(resolved.origin)) {
        continue;
      }
      const key = withoutFragment(absolute);
      if (resolved.origin === site.origin) {
        if (!queued.has(key)) {
          queued.add(key);
          queue.push(key);
        }
      } else {
        await fetchOnce(key);
      }
    }
    pages.set(path, {
      url: `${site.origin}${path}`,
      path,
      titles: dom.titles,
      descriptions: dom.descriptions,
      canonicals: dom.canonicals,
      links,
    });
  }

  return {
    site: site.name,
    origin: site.origin,
    robots,
    sitemap: { ...sitemapText, parse },
    pages: [...pages.values()],
    requests: [...requests.values()],
  };
}
