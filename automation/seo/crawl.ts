import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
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
  readonly openGraph: {
    readonly title: string | null;
    readonly description: string | null;
    readonly url: string | null;
    readonly image: string | null;
    readonly type: string | null;
    readonly twitterCard: string | null;
    readonly twitterTitle: string | null;
    readonly twitterDescription: string | null;
    readonly twitterImage: string | null;
  };
  readonly jsonLd: string[];
  readonly rssLink: boolean;
  readonly inlineScripts: string[];
  readonly scriptSrcs: string[];
  readonly images: {
    readonly src: string;
    readonly width: string | null;
    readonly height: string | null;
  }[];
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
      titles: all("head title").map((element) => element.textContent),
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
      openGraph: {
        title:
          doc
            .querySelector('meta[property="og:title"]')
            ?.getAttribute("content") ?? null,
        description:
          doc
            .querySelector('meta[property="og:description"]')
            ?.getAttribute("content") ?? null,
        url:
          doc
            .querySelector('meta[property="og:url"]')
            ?.getAttribute("content") ?? null,
        image:
          doc
            .querySelector('meta[property="og:image"]')
            ?.getAttribute("content") ?? null,
        type:
          doc
            .querySelector('meta[property="og:type"]')
            ?.getAttribute("content") ?? null,
        twitterCard:
          doc
            .querySelector('meta[name="twitter:card"]')
            ?.getAttribute("content") ?? null,
        twitterTitle:
          doc
            .querySelector('meta[name="twitter:title"]')
            ?.getAttribute("content") ?? null,
        twitterDescription:
          doc
            .querySelector('meta[name="twitter:description"]')
            ?.getAttribute("content") ?? null,
        twitterImage:
          doc
            .querySelector('meta[name="twitter:image"]')
            ?.getAttribute("content") ?? null,
      },
      jsonLd: all('script[type="application/ld+json"]').map(
        (element) => element.textContent ?? "",
      ),
      rssLink: all('link[rel="alternate"]').some(
        (element) => element.getAttribute("type") === "application/rss+xml",
      ),
      inlineScripts: all("script:not([src])").map(
        (element) => element.textContent ?? "",
      ),
      scriptSrcs: all("script[src]").map(
        (element) => element.getAttribute("src") ?? "",
      ),
      images: all("img").map((element) => ({
        src: element.getAttribute("src") ?? "",
        width: element.getAttribute("width"),
        height: element.getAttribute("height"),
      })),
    };
  }, html);
}

function markupFlags(source: string): {
  readonly pagefind: boolean;
  readonly sandpack: boolean;
  readonly godbolt: boolean;
  readonly giscus: boolean;
  readonly giscusAllowed: boolean;
  readonly renderBlocking: boolean;
} {
  const head = source.match(/<head[\s\S]*?<\/head>/i)?.[0] ?? "";
  const giscusAllowed =
    /<body[\s\S]*<script[^>]+src="[^"]*giscus\.app[^"]*"[^>]*(async|defer)/i.test(
      source,
    ) ||
    /<body[\s\S]*<script[^>]+(async|defer)[^>]+src="[^"]*giscus\.app/i.test(
      source,
    );
  const renderBlocking =
    /<head[\s\S]*<script[^>]+src="https?:\/\/(?!abindran\.com|blog\.abindran\.com)[^"]+"/i.test(
      head,
    ) && !/<head[\s\S]*<script[^>]+(?:async|defer)/i.test(head);
  return {
    pagefind: source.includes("pagefind"),
    sandpack: source.includes("sandpack"),
    godbolt: source.includes("godbolt"),
    giscus: source.includes("giscus.app"),
    giscusAllowed,
    renderBlocking,
  };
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
 * Options for one crawl.
 */
export interface CrawlOptions {
  readonly homepageHtmlLimit?: number;
}

/**
 * Crawls one served site and collects the report the SEO rules read.
 *
 * @param page - A Playwright page used for `DOMParser` and lab metrics.
 * @param request - A Playwright request context for every fetch.
 * @param site - The site to crawl.
 * @param sites - Every served site. A URL on any of their production origins is internal.
 * @param options - Caps that differ between the real site and the fixture site.
 * @returns The site report, with every URL in its production form.
 */
export async function crawlSite(
  page: Page,
  request: APIRequestContext,
  site: ServedSite,
  sites: readonly ServedSite[],
  options: CrawlOptions = {},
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
    const measured =
      site.origin === "https://abindran.com" ||
      site.origin === "https://blog.abindran.com";
    const vitals = measured
      ? await measurePage(
          page,
          `http://127.0.0.1:${String(site.port)}${path}`,
          site.origin === "https://blog.abindran.com" ||
            site.origin === "https://abindran.com",
          path === "/posts/fixture-post/",
        )
      : { lcp: null, cls: 0, inp: null, fontRequests: 0 };
    const scripts = [...dom.inlineScripts];
    for (const src of dom.scriptSrcs) {
      if (src.startsWith("http") && !src.startsWith(site.origin)) {
        continue;
      }
      const absolute = new URL(src, `${site.origin}${path}`).href;
      const script = await fetchOnce(absolute);
      scripts.push(script.body);
    }
    const images = [];
    for (const image of dom.images) {
      if (image.src === "") {
        continue;
      }
      const absolute = new URL(image.src, `${site.origin}${path}`).href;
      const fetched = await fetchOnce(absolute);
      images.push({
        bytes: Buffer.byteLength(fetched.body),
        width: image.width,
        height: image.height,
      });
    }
    pages.set(path, {
      url: `${site.origin}${path}`,
      path,
      titles: dom.titles,
      descriptions: dom.descriptions,
      canonicals: dom.canonicals,
      links,
      openGraph: dom.openGraph,
      jsonLd: dom.jsonLd,
      rssLink: dom.rssLink,
      scriptGzip: gzipSync(Buffer.from(scripts.join("\n"))).length,
      fontRequests: vitals.fontRequests,
      htmlBytes: Buffer.byteLength(fetched.body),
      ...(measured ? { lcp: vitals.lcp, cls: vitals.cls } : {}),
      ...(site.origin === "https://blog.abindran.com" ||
      site.origin === "https://abindran.com"
        ? { inp: vitals.inp }
        : {}),
      contentImages: images,
      markup: markupFlags(fetched.body),
    });
  }

  const ogImages: Record<
    string,
    {
      status: number;
      contentType: string;
      bytes: number;
      width: number;
      height: number;
    }
  > = {};
  if (
    site.origin === "https://abindran.com" ||
    site.origin === "https://blog.abindran.com"
  ) {
    for (const entry of pages.values()) {
      const image = entry.openGraph?.image;
      if (
        image === undefined ||
        image === null ||
        image === "" ||
        ogImages[image] !== undefined
      ) {
        continue;
      }
      ogImages[image] = await fetchPng(request, site, image);
    }
  }
  const rss =
    site.origin === "https://blog.abindran.com"
      ? await text("/rss.xml")
      : undefined;

  return {
    site: site.name,
    origin: site.origin,
    robots,
    sitemap: { ...sitemapText, parse },
    pages: [...pages.values()],
    requests: [...requests.values()],
    ...(rss === undefined ? {} : { rss }),
    ...(site.origin === "https://blog.abindran.com"
      ? {
          cssGzip: blogCssGzip(),
          homepageHtmlLimit: options.homepageHtmlLimit ?? 30 * 1024,
        }
      : {}),
    ogImages,
  };
}

function blogCssGzip(): number {
  const files = readdirSync("apps/blog/src/styles")
    .filter((name) => name.endsWith(".css"))
    .map((name) => readFileSync(join("apps/blog/src/styles", name)));
  files.push(readFileSync("packages/design-tokens/generated/tokens.css"));
  return gzipSync(Buffer.concat(files)).length;
}

async function fetchPng(
  request: APIRequestContext,
  site: ServedSite,
  url: string,
): Promise<{
  status: number;
  contentType: string;
  bytes: number;
  width: number;
  height: number;
}> {
  const target = new URL(url);
  const local = new URL(
    `${target.pathname}${target.search}`,
    `http://127.0.0.1:${String(site.port)}`,
  );
  const response = await request.get(local.href, { failOnStatusCode: false });
  const body = Buffer.from(await response.body());
  const png = body.length >= 24 && body.toString("ascii", 1, 4) === "PNG";
  return {
    status: response.status(),
    contentType: response.headers()["content-type"] ?? "",
    bytes: body.length,
    width: png ? body.readUInt32BE(16) : 0,
    height: png ? body.readUInt32BE(20) : 0,
  };
}

async function measurePage(
  page: Page,
  url: string,
  clickTheme: boolean,
  clickCopy: boolean,
): Promise<{
  lcp: number | null;
  cls: number;
  inp: number | null;
  fontRequests: number;
}> {
  let fontRequests = 0;
  const onRequest = (request: {
    url: () => string;
    resourceType: () => string;
  }): void => {
    const target = request.url();
    if (
      request.resourceType() === "font" ||
      /\.(?:woff2?|ttf|otf)(?:$|\?)/.test(target)
    ) {
      fontRequests += 1;
    }
  };
  page.on("request", onRequest);
  await page.addInitScript(() => {
    const record = window as Window & { __lcp?: number | null; __cls?: number };
    record.__lcp = null;
    record.__cls = 0;
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1];
      if (last) {
        record.__lcp = last.startTime;
      }
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & {
          value?: number;
          hadRecentInput?: boolean;
        };
        if (!shift.hadRecentInput) {
          record.__cls = (record.__cls ?? 0) + (shift.value ?? 0);
        }
      }
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver(() => undefined).observe({
      type: "event",
      buffered: true,
      durationThreshold: 0,
    } as PerformanceObserverInit);
  });
  await page.goto(url, { waitUntil: "load" });
  await page.waitForTimeout(250);
  const vitals = await page.evaluate(() => {
    const record = window as Window & { __lcp?: number | null; __cls?: number };
    return { lcp: record.__lcp ?? null, cls: record.__cls ?? 0 };
  });
  let inp: number | null = null;
  if (clickTheme) {
    const button = page.getByRole("button", { name: /Use (light|dark) mode/ });
    if ((await button.count()) > 0) {
      await button.click();
      inp = await clickDuration(page);
    }
  }
  if (clickCopy) {
    const copy = page.getByRole("button", { name: "Copy" });
    if ((await copy.count()) > 0) {
      await copy.first().click();
      const duration = await clickDuration(page);
      inp = Math.max(inp ?? 0, duration);
    }
  }
  page.off("request", onRequest);
  return { lcp: vitals.lcp, cls: vitals.cls, inp, fontRequests };
}

async function clickDuration(page: Page): Promise<number> {
  return page.evaluate(() => {
    let max = 0;
    for (const entry of performance.getEntriesByType("event")) {
      if (entry.name === "click") {
        max = Math.max(max, entry.duration);
      }
    }
    return max;
  });
}
