import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  evaluateReport,
  fontFamilyTokensEmpty,
  formatFailure,
} from "../../scripts/seo/rules.ts";
import type { PageRecord, SiteReport } from "../../scripts/seo/rules.ts";

const ORIGIN = "https://blog.abindran.com";

function page(path: string, overrides: Partial<PageRecord> = {}): PageRecord {
  return {
    url: `${ORIGIN}${path}`,
    path,
    titles: [`Title ${path}`],
    descriptions: [`Description ${path}`],
    canonicals: [`${ORIGIN}${path}`],
    links: [],
    openGraph: {
      title: `Title ${path}`,
      description: `Description ${path}`,
      url: `${ORIGIN}${path}`,
      image: `${ORIGIN}/og/home.png`,
      type: "website",
      twitterCard: "summary_large_image",
      twitterTitle: `Title ${path}`,
      twitterDescription: `Description ${path}`,
      twitterImage: `${ORIGIN}/og/home.png`,
    },
    jsonLd: [
      JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Person",
            "@id": "https://abindran.com/#person",
            name: "abindran",
            url: "https://abindran.com/",
            sameAs: [],
          },
          { "@type": "WebSite", name: "blog.abindran.com", url: ORIGIN },
        ],
      }),
    ],
    rssLink: true,
    scriptGzip: 100,
    fontRequests: 0,
    htmlBytes: 1000,
    lcp: 100,
    cls: 0,
    inp: 10,
    contentImages: [],
    markup: {
      pagefind: false,
      sandpack: false,
      godbolt: false,
      giscus: false,
      giscusAllowed: false,
      renderBlocking: false,
    },
    ...overrides,
  };
}

function site(
  pages: PageRecord[],
  overrides: Partial<SiteReport> = {},
): SiteReport {
  return {
    site: "blog",
    origin: ORIGIN,
    robots: {
      status: 200,
      contentType: "text/plain",
      body: `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`,
    },
    sitemap: {
      status: 200,
      contentType: "application/xml",
      body: "",
      parse: {
        wellFormed: true,
        rootName: "urlset",
        rootNamespace: "http://www.sitemaps.org/schemas/sitemap/0.9",
        urls: pages.map((entry) => [`${ORIGIN}${entry.path}`]),
      },
    },
    pages,
    requests: pages.map((entry) => ({
      url: entry.url,
      status: 200,
      contentType: "text/html",
      error: null,
      ids: [],
    })),
    rss: {
      status: 200,
      contentType: "application/rss+xml; charset=utf-8",
      body: `<?xml version="1.0"?><rss version="2.0"><channel><link>${ORIGIN}/</link><item><link>${ORIGIN}/posts/fixture-post/</link></item></channel></rss>`,
    },
    cssGzip: 100,
    homepageHtmlLimit: 30 * 1024,
    ogImages: {
      [`${ORIGIN}/og/home.png`]: {
        status: 200,
        contentType: "image/png",
        bytes: 1000,
        width: 1200,
        height: 630,
      },
    },
    ...overrides,
  };
}

function lines(report: SiteReport): string[] {
  return evaluateReport({ origins: [ORIGIN], sites: [report] }).map(
    formatFailure,
  );
}

describe("blog SEO rules", () => {
  test("[REQ-SEO-001] a page without og:title fails SEO_OG_MISSING", () => {
    const home = page("/", {
      openGraph: {
        title: "",
        description: "Description /",
        url: `${ORIGIN}/`,
        image: `${ORIGIN}/og/home.png`,
        type: "website",
        twitterCard: "summary_large_image",
        twitterTitle: "Title /",
        twitterDescription: "Description /",
        twitterImage: `${ORIGIN}/og/home.png`,
      },
    });
    expect(
      lines(site([home])).some((line) => line.startsWith("SEO_OG_MISSING")),
    ).toBe(true);
  });

  test("[REQ-SEO-002] a homepage without RSS fails SEO_RSS_INVALID", () => {
    expect(
      lines(
        site([page("/")], { rss: { status: 404, contentType: "", body: "" } }),
      ).some((line) => line.startsWith("SEO_RSS_INVALID")),
    ).toBe(true);
  });

  test("[REQ-SEO-001] a bad PNG and unreadable JSON-LD fail", () => {
    const broken = page("/", {
      jsonLd: ["{"],
      lcp: null,
      cls: 0.2,
      inp: 500,
      fontRequests: 1,
      htmlBytes: 40 * 1024,
      contentImages: [{ bytes: 3 * 1024 * 1024, width: null, height: null }],
      markup: {
        pagefind: true,
        sandpack: true,
        godbolt: false,
        giscus: true,
        giscusAllowed: false,
        renderBlocking: true,
      },
    });
    const failed = lines(
      site([broken], {
        ogImages: {},
        rss: {
          status: 200,
          contentType: "text/plain",
          body: "<rss><link>http://nope</link></rss>",
        },
      }),
    );
    expect(failed.some((line) => line.startsWith("SEO_OG_IMAGE"))).toBe(true);
    expect(failed.some((line) => line.startsWith("SEO_JSONLD_INVALID"))).toBe(
      true,
    );
    expect(failed.some((line) => line.startsWith("SEO_CWV_LCP"))).toBe(true);
    expect(failed.some((line) => line.startsWith("SEO_CWV_CLS"))).toBe(true);
    expect(failed.some((line) => line.startsWith("SEO_CWV_INP"))).toBe(true);
    expect(failed.some((line) => line.startsWith("SEO_RSS_INVALID"))).toBe(
      true,
    );
    expect(failed.some((line) => line.startsWith("SEO_ASSET_BUDGET"))).toBe(
      true,
    );
  });

  test("[REQ-SEO-002] a post needs BlogPosting fields and a note needs Article", () => {
    const post = page("/posts/fixture-post/", { jsonLd: ["{}"] });
    expect(
      lines(site([page("/"), post])).some((line) =>
        line.includes("BlogPosting"),
      ),
    ).toBe(true);
    const note = page("/notes/fixture-note/", {
      jsonLd: [
        JSON.stringify({
          "@graph": [
            {
              "@type": "Article",
              headline: "Fixture note",
              description: "A fixture note for tests.",
              datePublished: "2026-11-02",
              dateModified: "2026-11-02",
              author: { "@id": "https://abindran.com/#person" },
              mainEntityOfPage: `${ORIGIN}/notes/fixture-note/`,
              image: `${ORIGIN}/og/home.png`,
            },
            { "@type": "BreadcrumbList", itemListElement: [{ name: "Home" }] },
          ],
        }),
      ],
    });
    expect(
      lines(site([page("/"), note])).some((line) => line.includes("Article")),
    ).toBe(false);
  });

  test("[REQ-SEO-003] script gzip over 20 KiB fails SEO_ASSET_BUDGET and a passing page is quiet", () => {
    expect(lines(site([page("/", { scriptGzip: 21 * 1024 })]))).toContain(
      "SEO_ASSET_BUDGET blog / same-origin JS gzip exceeds 20 KiB",
    );
    expect(lines(site([page("/")]))).toEqual([]);
    expect(
      lines(site([page("/search/", { scriptGzip: 80 * 1024 })])),
    ).not.toContain(
      "SEO_ASSET_BUDGET blog /search/ same-origin JS gzip exceeds 20 KiB",
    );
    const extra = page("/extra/");
    const { inp: _inp, ...withoutInp } = extra;
    void _inp;
    const mainMissing = site(
      [
        {
          ...withoutInp,
          url: "https://abindran.com/extra/",
          canonicals: ["https://abindran.com/extra/"],
        },
      ],
      { origin: "https://abindran.com" },
    );
    expect(
      lines(mainMissing).some((line) => line.startsWith("SEO_CWV_INP")),
    ).toBe(true);
    const mainOk = site(
      [
        {
          ...extra,
          url: "https://abindran.com/extra/",
          canonicals: ["https://abindran.com/extra/"],
          inp: 10,
        },
      ],
      { origin: "https://abindran.com" },
    );
    expect(lines(mainOk).some((line) => line.startsWith("SEO_CWV_INP"))).toBe(
      false,
    );
    const series = page("/series/fixture-series/", {
      jsonLd: [
        JSON.stringify({
          "@graph": [{ "@type": "BreadcrumbList", itemListElement: [] }],
        }),
      ],
    });
    expect(
      lines(site([page("/"), series])).some((line) =>
        line.includes("BreadcrumbList"),
      ),
    ).toBe(true);
    expect(
      lines(site([page("/", { jsonLd: ["{}", "{}"] })])).some((line) =>
        line.includes("2 JSON-LD scripts"),
      ),
    ).toBe(true);
    expect(lines(site([page("/search/", { jsonLd: [] })]))).not.toEqual(
      expect.arrayContaining([expect.stringContaining("JSON-LD scripts")]),
    );
    expect(lines(site([page("/", { jsonLd: ["null"] })]))).toEqual(
      expect.arrayContaining([expect.stringContaining("SEO_JSONLD_INVALID")]),
    );
  });

  test("[REQ-SEO-003] fontFamilyTokensEmpty is true only when leaves are absent", () => {
    expect(fontFamilyTokensEmpty()).toBe(false);
    const dir = mkdtempSync(join(tmpdir(), "font-tokens-"));
    const missing = join(dir, "missing.json");
    const invalid = join(dir, "invalid.json");
    const empty = join(dir, "empty.json");
    const blank = join(dir, "blank.json");
    writeFileSync(invalid, "{");
    writeFileSync(empty, JSON.stringify({ fontFamily: {} }));
    writeFileSync(blank, JSON.stringify({}));
    expect(fontFamilyTokensEmpty(missing)).toBe(true);
    expect(fontFamilyTokensEmpty(invalid)).toBe(true);
    expect(fontFamilyTokensEmpty(empty)).toBe(true);
    expect(fontFamilyTokensEmpty(blank)).toBe(true);
  });
});
