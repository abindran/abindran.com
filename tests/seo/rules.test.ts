import { describe, expect, test } from "vitest";
import {
  SITEMAP_MAX_URLS,
  SITEMAP_NAMESPACE,
  canonicalProblem,
  evaluateReport,
  formatFailure,
  normalizePath,
  pagePath,
  robotsProblems,
  withoutFragment,
} from "../../scripts/seo/rules.ts";
import type {
  FetchedText,
  PageRecord,
  RequestRecord,
  SiteReport,
  SitemapParse,
} from "../../scripts/seo/rules.ts";

const ORIGIN = "https://example.test";
const OTHER = "https://blog.example.test";

function html(url: string, ids: string[] = []): RequestRecord {
  return {
    url,
    status: 200,
    contentType: "text/html; charset=utf-8",
    error: null,
    ids,
  };
}

function page(path: string, overrides: Partial<PageRecord> = {}): PageRecord {
  return {
    url: `${ORIGIN}${path}`,
    path,
    titles: [`Title ${path}`],
    descriptions: [`Description ${path}`],
    canonicals: [`${ORIGIN}${path}`],
    links: [],
    ...overrides,
  };
}

const ROBOTS: FetchedText = {
  status: 200,
  contentType: "text/plain; charset=utf-8",
  body: `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`,
};

function sitemapParse(locs: readonly (readonly string[])[]): SitemapParse {
  return {
    wellFormed: true,
    rootName: "urlset",
    rootNamespace: SITEMAP_NAMESPACE,
    urls: locs,
  };
}

function cleanSite(): SiteReport {
  return {
    site: "ex",
    origin: ORIGIN,
    robots: ROBOTS,
    sitemap: {
      status: 200,
      contentType: "application/xml; charset=utf-8",
      body: "",
      parse: sitemapParse([[`${ORIGIN}/`], [`${ORIGIN}/a/`]]),
    },
    pages: [
      page("/", {
        links: [
          `${ORIGIN}/a/`,
          `${ORIGIN}/a/#top`,
          `${ORIGIN}/#`,
          "mailto:someone@example.test",
          "tel:+100",
          "https://elsewhere.test/x",
          `${OTHER}/`,
          "not a url",
        ],
      }),
      page("/a/", { links: [`${ORIGIN}/`] }),
    ],
    requests: [
      {
        url: `${ORIGIN}/robots.txt`,
        status: 200,
        contentType: ROBOTS.contentType,
        error: null,
        ids: null,
      },
      {
        url: `${ORIGIN}/sitemap.xml`,
        status: 200,
        contentType: "application/xml",
        error: null,
        ids: null,
      },
      html(`${ORIGIN}/`),
      html(`${ORIGIN}/a/`, ["top"]),
      html(`${OTHER}/`),
    ],
  };
}

function lines(...sites: SiteReport[]): string[] {
  return evaluateReport({ origins: [ORIGIN, OTHER], sites }).map(formatFailure);
}

function withSite(overrides: Partial<SiteReport>): SiteReport {
  return { ...cleanSite(), ...overrides };
}

function withPages(...pages: PageRecord[]): SiteReport {
  return withSite({ pages });
}

function withSitemap(
  parse: SitemapParse | null,
  status: number | null = 200,
): SiteReport {
  return withSite({
    sitemap: { status, contentType: "application/xml", body: "", parse },
  });
}

function withRobots(robots: Partial<FetchedText>): SiteReport {
  return withSite({ robots: { ...ROBOTS, ...robots } });
}

describe("SEO rules", () => {
  test("[REQ-HAR-010] a clean report passes", () => {
    expect(lines(cleanSite())).toEqual([]);
  });

  test("[REQ-HAR-010] SEO_TITLE_MISSING for no title element or an empty title, naming the page", () => {
    expect(lines(withPages(page("/", { titles: [] }), page("/a/")))).toEqual([
      "SEO_TITLE_MISSING ex / no title element",
    ]);
    expect(
      lines(withPages(page("/"), page("/a/", { titles: ["  "] }))),
    ).toEqual(["SEO_TITLE_MISSING ex /a/ empty title"]);
  });

  test("[REQ-HAR-010] SEO_TITLE_MULTIPLE for more than one title element", () => {
    expect(
      lines(withPages(page("/", { titles: ["a", "b"] }), page("/a/"))),
    ).toEqual(["SEO_TITLE_MULTIPLE ex / 2 title elements"]);
  });

  test("[REQ-HAR-010] SEO_TITLE_DUPLICATE names every page that shares a trimmed title", () => {
    expect(
      lines(
        withPages(
          page("/", { titles: ["Same"] }),
          page("/a/", { titles: [" Same "] }),
        ),
      ),
    ).toEqual([
      'SEO_TITLE_DUPLICATE ex / title "Same" repeats on /, /a/',
      'SEO_TITLE_DUPLICATE ex /a/ title "Same" repeats on /, /a/',
    ]);
  });

  test("[REQ-HAR-010] SEO_DESCRIPTION_MISSING for no meta description, no content, or empty content", () => {
    expect(
      lines(withPages(page("/", { descriptions: [] }), page("/a/"))),
    ).toEqual(["SEO_DESCRIPTION_MISSING ex / no meta description"]);
    expect(
      lines(withPages(page("/", { descriptions: [null] }), page("/a/"))),
    ).toEqual(["SEO_DESCRIPTION_MISSING ex / empty meta description"]);
    expect(
      lines(withPages(page("/", { descriptions: [" "] }), page("/a/"))),
    ).toEqual(["SEO_DESCRIPTION_MISSING ex / empty meta description"]);
  });

  test("[REQ-HAR-010] SEO_DESCRIPTION_MULTIPLE for more than one meta description", () => {
    expect(
      lines(
        withPages(page("/", { descriptions: ["a", "b", "c"] }), page("/a/")),
      ),
    ).toEqual(["SEO_DESCRIPTION_MULTIPLE ex / 3 meta descriptions"]);
  });

  test("[REQ-HAR-010] SEO_DESCRIPTION_DUPLICATE names both pages that share a description", () => {
    expect(
      lines(
        withPages(
          page("/", { descriptions: ["Same"] }),
          page("/a/", { descriptions: ["Same"] }),
        ),
      ),
    ).toEqual([
      'SEO_DESCRIPTION_DUPLICATE ex / description "Same" repeats on /, /a/',
      'SEO_DESCRIPTION_DUPLICATE ex /a/ description "Same" repeats on /, /a/',
    ]);
  });

  test("[REQ-HAR-010] SEO_CANONICAL_MISSING for no canonical link, naming the page", () => {
    expect(
      lines(withPages(page("/"), page("/a/", { canonicals: [] }))),
    ).toEqual(["SEO_CANONICAL_MISSING ex /a/ no canonical link"]);
  });

  test("[REQ-HAR-010] SEO_CANONICAL_MULTIPLE for more than one canonical link", () => {
    expect(
      lines(
        withPages(
          page("/"),
          page("/a/", { canonicals: [`${ORIGIN}/a/`, `${ORIGIN}/a/`] }),
        ),
      ),
    ).toEqual(["SEO_CANONICAL_MULTIPLE ex /a/ 2 canonical links"]);
  });

  test("[REQ-HAR-010] SEO_CANONICAL_INVALID for a canonical that is not https on the origin, has a query or fragment, or names another path", () => {
    expect(canonicalProblem(null, ORIGIN, "/")).toBe("canonical has no href");
    expect(canonicalProblem("/a/", ORIGIN, "/a/")).toBe(
      "canonical /a/ is not an absolute URL",
    );
    expect(canonicalProblem("http://example.test/", ORIGIN, "/")).toBe(
      `canonical http://example.test/ is not on ${ORIGIN}`,
    );
    expect(canonicalProblem(`${OTHER}/`, ORIGIN, "/")).toBe(
      `canonical ${OTHER}/ is not on ${ORIGIN}`,
    );
    expect(canonicalProblem(`${ORIGIN}/?q=1`, ORIGIN, "/")).toBe(
      `canonical ${ORIGIN}/?q=1 has a query or fragment`,
    );
    expect(canonicalProblem(`${ORIGIN}/#top`, ORIGIN, "/")).toBe(
      `canonical ${ORIGIN}/#top has a query or fragment`,
    );
    expect(canonicalProblem(`${ORIGIN}/b/`, ORIGIN, "/a/")).toBe(
      `canonical ${ORIGIN}/b/ does not match page path /a/`,
    );
    expect(canonicalProblem(`${ORIGIN}/a`, ORIGIN, "/a/")).toBeNull();
    expect(
      canonicalProblem(`${ORIGIN}/a/index.html`, ORIGIN, "/a/"),
    ).toBeNull();
    expect(
      lines(
        withPages(page("/"), page("/a/", { canonicals: [`${ORIGIN}/b/`] })),
      ),
    ).toEqual([
      `SEO_CANONICAL_INVALID ex /a/ canonical ${ORIGIN}/b/ does not match page path /a/`,
      `SEO_SITEMAP_INVALID ex /sitemap.xml loc ${ORIGIN}/a/ differs from its page canonical ${ORIGIN}/b/`,
    ]);
  });

  test("[REQ-HAR-010] SEO_CRAWL_INCOMPLETE for an empty crawl", () => {
    expect(lines(withSite({ pages: [], requests: [] }))).toEqual([
      "SEO_CRAWL_INCOMPLETE ex / / was not requested",
      "SEO_CRAWL_INCOMPLETE ex / no page was crawled",
      `SEO_CRAWL_INCOMPLETE ex / sitemap loc ${ORIGIN}/ was not requested`,
      `SEO_CRAWL_INCOMPLETE ex /a/ sitemap loc ${ORIGIN}/a/ was not requested`,
    ]);
  });

  test("[REQ-HAR-010] SEO_CRAWL_INCOMPLETE for a skipped / or a / that is not 200 HTML", () => {
    const site = cleanSite();
    const withoutHome = site.requests.filter(
      (record) => record.url !== `${ORIGIN}/`,
    );
    expect(lines(withSite({ requests: withoutHome }))).toEqual([
      "SEO_CRAWL_INCOMPLETE ex / / was not requested",
      `SEO_CRAWL_INCOMPLETE ex / sitemap loc ${ORIGIN}/ was not requested`,
      `SEO_LINK_BROKEN ex / ${ORIGIN}/# was not requested`,
      `SEO_LINK_BROKEN ex /a/ ${ORIGIN}/ was not requested`,
    ]);
    const notFound = site.requests.map((record) =>
      record.url === `${ORIGIN}/`
        ? { ...record, status: 404, contentType: "text/html" }
        : record,
    );
    expect(lines(withSite({ requests: notFound }))).toEqual([
      "SEO_CRAWL_INCOMPLETE ex / / returned 404 text/html, not 200 HTML",
      `SEO_LINK_BROKEN ex / ${ORIGIN}/# returned 404`,
      `SEO_LINK_BROKEN ex /a/ ${ORIGIN}/ returned 404`,
      `SEO_SITEMAP_INVALID ex /sitemap.xml loc ${ORIGIN}/ is not a 200 HTML page`,
    ]);
  });

  test("[REQ-HAR-010] SEO_CRAWL_INCOMPLETE for a sitemap loc with no recorded request", () => {
    expect(
      lines(
        withSitemap(
          sitemapParse([[`${ORIGIN}/`], [`${ORIGIN}/a/`], [`${ORIGIN}/b/`]]),
        ),
      ),
    ).toEqual([
      `SEO_CRAWL_INCOMPLETE ex /b/ sitemap loc ${ORIGIN}/b/ was not requested`,
    ]);
  });

  test("[REQ-HAR-010] SEO_SITEMAP_MISSING when sitemap.xml is not 200", () => {
    expect(lines(withSitemap(null, 404))).toEqual([
      "SEO_SITEMAP_MISSING ex /sitemap.xml status 404",
    ]);
    expect(lines(withSitemap(null, null))).toEqual([
      "SEO_SITEMAP_MISSING ex /sitemap.xml status null",
    ]);
  });

  test("[REQ-HAR-010] SEO_SITEMAP_INVALID for XML that does not parse or a root that is not a sitemap urlset", () => {
    expect(lines(withSitemap(null))).toEqual([
      "SEO_SITEMAP_INVALID ex /sitemap.xml not parseable XML",
    ]);
    expect(
      lines(withSitemap({ ...sitemapParse([]), wellFormed: false })),
    ).toEqual(["SEO_SITEMAP_INVALID ex /sitemap.xml not parseable XML"]);
    expect(
      lines(withSitemap({ ...sitemapParse([]), rootName: "sitemapindex" })),
    ).toEqual([
      `SEO_SITEMAP_INVALID ex /sitemap.xml root is sitemapindex in ${SITEMAP_NAMESPACE}, not urlset in ${SITEMAP_NAMESPACE}`,
    ]);
    expect(
      lines(withSitemap({ ...sitemapParse([]), rootNamespace: null })),
    ).toEqual([
      `SEO_SITEMAP_INVALID ex /sitemap.xml root is urlset in null, not urlset in ${SITEMAP_NAMESPACE}`,
    ]);
  });

  test("[REQ-HAR-010] SEO_SITEMAP_INVALID for a url without one loc, a loc off the origin, and a repeated loc", () => {
    expect(
      lines(
        withSitemap(
          sitemapParse([
            [`${ORIGIN}/`],
            [`${ORIGIN}/a/`],
            [],
            [`${ORIGIN}/a/`, `${ORIGIN}/`],
            ["http://example.test/a/"],
            [`${OTHER}/`],
            ["/a/"],
            [`${ORIGIN}/a/`],
          ]),
        ),
      ),
    ).toEqual([
      "SEO_SITEMAP_INVALID ex /sitemap.xml loc /a/ is not an absolute URL on https://example.test",
      "SEO_SITEMAP_INVALID ex /sitemap.xml loc http://example.test/a/ is not an absolute URL on https://example.test",
      `SEO_SITEMAP_INVALID ex /sitemap.xml loc ${OTHER}/ is not an absolute URL on https://example.test`,
      `SEO_SITEMAP_INVALID ex /sitemap.xml loc ${ORIGIN}/a/ repeats`,
      "SEO_SITEMAP_INVALID ex /sitemap.xml url entry 3 has 0 loc elements",
      "SEO_SITEMAP_INVALID ex /sitemap.xml url entry 4 has 2 loc elements",
    ]);
  });

  test("[REQ-HAR-010] SEO_SITEMAP_INVALID for more than 50000 url entries", () => {
    const urls = Array.from({ length: SITEMAP_MAX_URLS + 1 }, (_, index) => [
      index === 0
        ? `${ORIGIN}/`
        : index === 1
          ? `${ORIGIN}/a/`
          : `${ORIGIN}/p${String(index)}/`,
    ]);
    const failures = lines(withSitemap(sitemapParse(urls))).filter((line) =>
      line.startsWith("SEO_SITEMAP_INVALID"),
    );
    expect(failures).toEqual([
      `SEO_SITEMAP_INVALID ex /sitemap.xml ${String(SITEMAP_MAX_URLS + 1)} url entries is more than ${String(SITEMAP_MAX_URLS)}`,
    ]);
  });

  test("[REQ-HAR-010] SEO_SITEMAP_INVALID for a loc whose page is not 200 HTML and a crawled page missing from the sitemap", () => {
    const site = cleanSite();
    const requests = site.requests.map((record) =>
      record.url === `${ORIGIN}/a/`
        ? { ...record, contentType: "application/json" }
        : record,
    );
    expect(lines(withSite({ requests }))).toEqual([
      `SEO_SITEMAP_INVALID ex /sitemap.xml loc ${ORIGIN}/a/ is not a 200 HTML page`,
    ]);
    expect(lines(withSitemap(sitemapParse([[`${ORIGIN}/`]])))).toEqual([
      `SEO_SITEMAP_INVALID ex /sitemap.xml crawled page ${ORIGIN}/a/ is missing from the sitemap`,
    ]);
  });

  test("[REQ-HAR-010] SEO_ROBOTS_MISSING when robots.txt is not 200", () => {
    expect(lines(withRobots({ status: 404 }))).toEqual([
      "SEO_ROBOTS_MISSING ex /robots.txt status 404",
    ]);
  });

  test("[REQ-HAR-010] SEO_ROBOTS_INVALID for a wrong content type, a malformed line, a rule before User-agent, no Sitemap line, and Disallow: / for *", () => {
    expect(lines(withRobots({ contentType: "text/html" }))).toEqual([
      "SEO_ROBOTS_INVALID ex /robots.txt content type text/html is not text/plain",
    ]);
    expect(lines(withRobots({ contentType: "" }))).toEqual([
      "SEO_ROBOTS_INVALID ex /robots.txt content type (none) is not text/plain",
    ]);
    expect(
      robotsProblems(
        {
          ...ROBOTS,
          body: [
            "Disallow: /private/",
            "no colon here",
            "bad field: x",
            "User-agent: bot",
            "User-agent: *",
            "Disallow: /",
            `Sitemap: ${OTHER}/sitemap.xml`,
          ].join("\r\n"),
        },
        ORIGIN,
      ),
    ).toEqual([
      "line 1 has a rule before any User-agent",
      "line 2 is not <field>:<value>",
      "line 3 is not <field>:<value>",
      "line 6 disallows / for User-agent *",
      `no Sitemap: ${ORIGIN}/sitemap.xml line`,
    ]);
  });

  test("[REQ-HAR-010] # comment and Crawl-delay lines pass, and Disallow: / for another agent passes", () => {
    expect(
      robotsProblems(
        {
          ...ROBOTS,
          body: [
            "# robots for the site",
            "",
            "User-agent: badbot # comment",
            "Disallow: /",
            "Crawl-delay: 10",
            "User-agent: *",
            "Allow: /",
            "Disallow: /drafts/",
            `Sitemap: ${ORIGIN}/sitemap.xml # listed`,
          ].join("\n"),
        },
        ORIGIN,
      ),
    ).toEqual([]);
  });

  test("[REQ-HAR-010] SEO_LINK_BROKEN for a 404, a network error, a missing fragment id, and a URL that was never requested, naming the page and the link", () => {
    const site = cleanSite();
    const home = page("/", {
      links: [
        `${ORIGIN}/missing/`,
        `${ORIGIN}/missing/`,
        `${ORIGIN}/down/`,
        `${ORIGIN}/a/#nowhere`,
        `${ORIGIN}/a/#top`,
        `${ORIGIN}/never/`,
        `${OTHER}/gone/`,
      ],
    });
    expect(
      lines(
        withSite({
          pages: [home, page("/a/")],
          requests: [
            ...site.requests,
            {
              url: `${ORIGIN}/missing/`,
              status: 404,
              contentType: "text/html",
              error: null,
              ids: null,
            },
            {
              url: `${ORIGIN}/down/`,
              status: null,
              contentType: "",
              error: "ECONNREFUSED",
              ids: null,
            },
            {
              url: `${OTHER}/gone/`,
              status: 410,
              contentType: "text/html",
              error: null,
              ids: null,
            },
          ],
        }),
      ),
    ).toEqual([
      `SEO_LINK_BROKEN ex / ${OTHER}/gone/ returned 410`,
      `SEO_LINK_BROKEN ex / ${ORIGIN}/a/#nowhere has no element with id "nowhere"`,
      `SEO_LINK_BROKEN ex / ${ORIGIN}/down/ network error ECONNREFUSED`,
      `SEO_LINK_BROKEN ex / ${ORIGIN}/missing/ returned 404`,
      `SEO_LINK_BROKEN ex / ${ORIGIN}/never/ was not requested`,
    ]);
  });

  test('[REQ-HAR-010] href="#" passes and a percent-encoded fragment matches its decoded id', () => {
    const site = cleanSite();
    expect(
      lines(
        withSite({
          pages: [
            page("/", { links: [`${ORIGIN}/#`, `${ORIGIN}/a/#caf%C3%A9`] }),
            page("/a/"),
          ],
          requests: [
            ...site.requests.filter((r) => r.url !== `${ORIGIN}/a/`),
            html(`${ORIGIN}/a/`, ["café"]),
          ],
        }),
      ),
    ).toEqual([]);
  });

  test("[REQ-HAR-010] a fragment with a malformed percent escape is SEO_LINK_BROKEN, not a crash, and matches its raw id", () => {
    const site = cleanSite();
    const requests = [
      ...site.requests.filter((r) => r.url !== `${ORIGIN}/a/`),
      html(`${ORIGIN}/a/`, ["ok%"]),
    ];
    expect(
      lines(
        withSite({
          pages: [
            page("/", { links: [`${ORIGIN}/a/#%zz`, `${ORIGIN}/a/#ok%`] }),
            page("/a/"),
          ],
          requests,
        }),
      ),
    ).toEqual([
      `SEO_LINK_BROKEN ex / ${ORIGIN}/a/#%zz has no element with id "%zz"`,
    ]);
  });

  test("[REQ-HAR-010] a link to the other site is status-checked but is not a page of this site", () => {
    const blog: SiteReport = {
      site: "blog",
      origin: OTHER,
      robots: {
        ...ROBOTS,
        body: `User-agent: *\nSitemap: ${OTHER}/sitemap.xml\n`,
      },
      sitemap: {
        status: 200,
        contentType: "application/xml",
        body: "",
        parse: sitemapParse([[`${OTHER}/`]]),
      },
      pages: [
        {
          url: `${OTHER}/`,
          path: "/",
          titles: ["Title /"],
          descriptions: ["Description /"],
          canonicals: [`${OTHER}/`],
          links: [`${ORIGIN}/`],
        },
      ],
      requests: [html(`${OTHER}/`), html(`${ORIGIN}/`)],
    };
    expect(lines(cleanSite(), blog)).toEqual([]);
  });

  test("[REQ-HAR-010] failures are sorted by code, site, path, and detail", () => {
    const first = withPages(
      page("/", { titles: [] }),
      page("/a/", { canonicals: [] }),
    );
    const second: SiteReport = {
      ...withPages(page("/", { titles: [] }), page("/a/")),
      site: "aa",
    };
    expect(lines(first, second)).toEqual([
      "SEO_CANONICAL_MISSING ex /a/ no canonical link",
      "SEO_TITLE_MISSING aa / no title element",
      "SEO_TITLE_MISSING ex / no title element",
    ]);
  });

  test("[REQ-HAR-010] URL rule normalization drops index.html and adds a trailing slash to extensionless paths", () => {
    expect(normalizePath("/")).toBe("/");
    expect(normalizePath("/a")).toBe("/a/");
    expect(normalizePath("/a/")).toBe("/a/");
    expect(normalizePath("/a/index.html")).toBe("/a/");
    expect(normalizePath("/index.html")).toBe("/");
    expect(normalizePath("/a/b.xml")).toBe("/a/b.xml");
    expect(normalizePath("/v1.2/x")).toBe("/v1.2/x/");
    expect(pagePath(`${ORIGIN}/a?q=1#f`)).toBe("/a/");
    expect(pagePath("not a url")).toBeNull();
    expect(withoutFragment(`${ORIGIN}/a/#f`)).toBe(`${ORIGIN}/a/`);
    expect(withoutFragment(`${ORIGIN}/a/`)).toBe(`${ORIGIN}/a/`);
  });
});
