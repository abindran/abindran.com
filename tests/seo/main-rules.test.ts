import { describe, expect, test } from "vitest";
import { evaluateReport, formatFailure } from "../../scripts/seo/rules.ts";
import type { PageRecord, SiteReport } from "../../scripts/seo/rules.ts";
import { homeGraph } from "../../apps/blog/src/lib/seo.ts";
import { parseProfile } from "../../packages/profile/src/index.ts";
import { readRepoFile } from "../helpers.ts";

const ORIGIN = "https://abindran.com";

function page(path: string, overrides: Partial<PageRecord> = {}): PageRecord {
  const profile = parseProfile({
    name: "abindran",
    bio: "Main site fixture bio for abindran.com tests.",
    sameAs: ["https://github.com/abindran"],
    email: "hello@abindran.com",
  });
  return {
    url: `${ORIGIN}${path}`,
    path,
    titles: ["abindran.com"],
    descriptions: ["Main site fixture bio for abindran.com tests."],
    canonicals: [`${ORIGIN}${path}`],
    links: [],
    openGraph: {
      title: "abindran.com",
      description: "Main site fixture bio for abindran.com tests.",
      url: `${ORIGIN}${path}`,
      image: `${ORIGIN}/og/home.png`,
      type: "website",
      twitterCard: "summary_large_image",
      twitterTitle: "abindran.com",
      twitterDescription: "Main site fixture bio for abindran.com tests.",
      twitterImage: `${ORIGIN}/og/home.png`,
    },
    jsonLd: [JSON.stringify(homeGraph(profile, ORIGIN, "abindran.com"))],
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
    site: "main",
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

describe("main SEO rules", () => {
  test("[REQ-MAIN-008] a clean main homepage passes SEO checks", () => {
    expect(lines(site([page("/")]))).toEqual([]);
    const index = readRepoFile("apps/main/src/pages/index.astro");
    expect(index).toContain('title="abindran.com"');
  });

  test("[REQ-MAIN-009] Person omits email and WebSite uses the origin", () => {
    const profile = parseProfile({
      name: "abindran",
      bio: "",
      email: "hello@abindran.com",
      sameAs: ["https://github.com/abindran"],
    });
    const graph = homeGraph(profile, ORIGIN, "abindran.com") as {
      "@graph": Record<string, unknown>[];
    };
    expect(graph["@graph"][0]).not.toHaveProperty("email");
    expect(graph["@graph"][1]).toMatchObject({
      "@type": "WebSite",
      name: "abindran.com",
      url: ORIGIN,
    });
    expect(lines(site([page("/")]))).toEqual([]);
  });

  test("[REQ-MAIN-010] a missing description or INP fails seo:check", () => {
    expect(
      lines(site([page("/", { descriptions: [] })])).some((line) =>
        line.includes("description"),
      ),
    ).toBe(true);
    const { inp: _inp, ...withoutInp } = page("/");
    void _inp;
    expect(
      lines(site([withoutInp])).some((line) => line.startsWith("SEO_CWV_INP")),
    ).toBe(true);
  });
});
