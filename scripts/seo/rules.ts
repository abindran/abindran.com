import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * SEO failure codes from REQ-HAR-010.
 */
export type SeoCode =
  | "SEO_CANONICAL_INVALID"
  | "SEO_CANONICAL_MISSING"
  | "SEO_CANONICAL_MULTIPLE"
  | "SEO_CRAWL_INCOMPLETE"
  | "SEO_DESCRIPTION_DUPLICATE"
  | "SEO_DESCRIPTION_MISSING"
  | "SEO_DESCRIPTION_MULTIPLE"
  | "SEO_LINK_BROKEN"
  | "SEO_ROBOTS_INVALID"
  | "SEO_ROBOTS_MISSING"
  | "SEO_SITEMAP_INVALID"
  | "SEO_SITEMAP_MISSING"
  | "SEO_TITLE_DUPLICATE"
  | "SEO_TITLE_MISSING"
  | "SEO_TITLE_MULTIPLE"
  | "SEO_OG_MISSING"
  | "SEO_OG_IMAGE"
  | "SEO_JSONLD_INVALID"
  | "SEO_RSS_INVALID"
  | "SEO_RSS_LINK_MISSING"
  | "SEO_ASSET_BUDGET"
  | "SEO_CWV_LCP"
  | "SEO_CWV_CLS"
  | "SEO_CWV_INP";

/**
 * Sitemap namespace required on the `urlset` root.
 */
export const SITEMAP_NAMESPACE = "http://www.sitemaps.org/schemas/sitemap/0.9";

/**
 * Maximum number of `url` entries in one sitemap.
 */
export const SITEMAP_MAX_URLS = 50000;

/**
 * One fetched text resource, such as `robots.txt` or `sitemap.xml`.
 */
export interface FetchedText {
  readonly status: number | null;
  readonly contentType: string;
  readonly body: string;
}

/**
 * Sitemap structure read with `DOMParser` in the page.
 */
export interface SitemapParse {
  readonly wellFormed: boolean;
  readonly rootName: string;
  readonly rootNamespace: string | null;
  readonly urls: readonly (readonly string[])[];
}

/**
 * Open Graph and Twitter tags read from one page.
 */
export interface OpenGraph {
  readonly title: string | null;
  readonly description: string | null;
  readonly url: string | null;
  readonly image: string | null;
  readonly type: string | null;
  readonly twitterCard: string | null;
  readonly twitterTitle: string | null;
  readonly twitterDescription: string | null;
  readonly twitterImage: string | null;
}

/**
 * A content image on a page.
 */
export interface ContentImage {
  readonly bytes: number;
  readonly width: string | null;
  readonly height: string | null;
}

/**
 * Markup flags used by the asset budget.
 */
export interface MarkupFlags {
  readonly pagefind: boolean;
  readonly sandpack: boolean;
  readonly godbolt: boolean;
  readonly giscus: boolean;
  readonly giscusAllowed: boolean;
  readonly renderBlocking: boolean;
}

/**
 * A fetched OG image.
 */
export interface OgImage {
  readonly status: number;
  readonly contentType: string;
  readonly bytes: number;
  readonly width: number;
  readonly height: number;
}

/**
 * One crawled HTML page of a site.
 */
export interface PageRecord {
  readonly url: string;
  readonly path: string;
  readonly titles: readonly string[];
  readonly descriptions: readonly (string | null)[];
  readonly canonicals: readonly (string | null)[];
  readonly links: readonly string[];
  readonly openGraph?: OpenGraph;
  readonly jsonLd?: readonly string[];
  readonly rssLink?: boolean;
  readonly scriptGzip?: number;
  readonly fontRequests?: number;
  readonly htmlBytes?: number;
  readonly lcp?: number | null;
  readonly cls?: number | null;
  readonly inp?: number | null;
  readonly contentImages?: readonly ContentImage[];
  readonly markup?: MarkupFlags;
}

/**
 * One requested URL and its final result.
 */
export interface RequestRecord {
  readonly url: string;
  readonly status: number | null;
  readonly contentType: string;
  readonly error: string | null;
  readonly ids: readonly string[] | null;
}

/**
 * Everything collected for one site.
 */
export interface SiteReport {
  readonly site: string;
  readonly origin: string;
  readonly robots: FetchedText;
  readonly sitemap: FetchedText & { readonly parse: SitemapParse | null };
  readonly pages: readonly PageRecord[];
  readonly requests: readonly RequestRecord[];
  readonly rss?: FetchedText;
  readonly cssGzip?: number;
  readonly homepageHtmlLimit?: number;
  readonly ogImages?: Readonly<Record<string, OgImage>>;
}

/**
 * The collected SEO report for every checked site.
 */
export interface SeoReport {
  readonly origins: readonly string[];
  readonly sites: readonly SiteReport[];
}

/**
 * One SEO rule failure.
 */
export interface SeoFailure {
  readonly code: SeoCode;
  readonly site: string;
  readonly path: string;
  readonly detail: string;
}

/**
 * Normalizes a URL path to a page path under the URL rule.
 *
 * @param pathname - A URL path with no query or fragment.
 * @returns The path with a final `index.html` dropped and a final `/` added
 * when the last segment has no `.`.
 */
export function normalizePath(pathname: string): string {
  const path = pathname.endsWith("/index.html")
    ? pathname.slice(0, -"index.html".length)
    : pathname;
  const last = path.slice(path.lastIndexOf("/") + 1);
  return path.endsWith("/") || last.includes(".") ? path : `${path}/`;
}

/**
 * Returns the page path of an absolute URL under the URL rule.
 *
 * @param url - An absolute URL.
 * @returns The normalized page path, or `null` when the URL is not valid.
 */
export function pagePath(url: string): string | null {
  try {
    return normalizePath(new URL(url).pathname);
  } catch {
    return null;
  }
}

/**
 * Drops the fragment from a URL.
 *
 * @param url - An absolute URL.
 * @returns The URL text before `#`.
 */
export function withoutFragment(url: string): string {
  const index = url.indexOf("#");
  return index === -1 ? url : url.slice(0, index);
}

function originOf(url: string): string | null {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

function decodeFragment(fragment: string): string {
  try {
    return decodeURIComponent(fragment);
  } catch {
    return fragment;
  }
}

function isHtml(record: RequestRecord | undefined): boolean {
  return (
    record !== undefined &&
    record.status === 200 &&
    record.contentType.toLowerCase().startsWith("text/html")
  );
}

function compare(a: string, b: string): number {
  if (a < b) {
    return -1;
  }
  return a > b ? 1 : 0;
}

type Emit = (code: SeoCode, path: string, detail: string) => void;

function checkPage(page: PageRecord, origin: string, emit: Emit): void {
  const [title] = page.titles;
  if (title === undefined) {
    emit("SEO_TITLE_MISSING", page.path, "no title element");
  } else if (page.titles.length > 1) {
    emit(
      "SEO_TITLE_MULTIPLE",
      page.path,
      `${String(page.titles.length)} title elements`,
    );
  } else if (title.trim() === "") {
    emit("SEO_TITLE_MISSING", page.path, "empty title");
  }
  const [description] = page.descriptions;
  if (description === undefined) {
    emit("SEO_DESCRIPTION_MISSING", page.path, "no meta description");
  } else if (page.descriptions.length > 1) {
    emit(
      "SEO_DESCRIPTION_MULTIPLE",
      page.path,
      `${String(page.descriptions.length)} meta descriptions`,
    );
  } else if ((description ?? "").trim() === "") {
    emit("SEO_DESCRIPTION_MISSING", page.path, "empty meta description");
  }
  const [canonical] = page.canonicals;
  if (canonical === undefined) {
    emit("SEO_CANONICAL_MISSING", page.path, "no canonical link");
  } else if (page.canonicals.length > 1) {
    emit(
      "SEO_CANONICAL_MULTIPLE",
      page.path,
      `${String(page.canonicals.length)} canonical links`,
    );
  } else {
    const reason = canonicalProblem(canonical, origin, page.path);
    if (reason !== null) {
      emit("SEO_CANONICAL_INVALID", page.path, reason);
    }
  }
}

/**
 * Explains why a canonical URL is invalid for a page.
 *
 * @param canonical - The canonical `href`, or `null` when it has none.
 * @param origin - The site's production origin.
 * @param path - The page path.
 * @returns The reason, or `null` when the canonical is valid.
 */
export function canonicalProblem(
  canonical: string | null,
  origin: string,
  path: string,
): string | null {
  if (canonical === null) {
    return "canonical has no href";
  }
  let url: URL;
  try {
    url = new URL(canonical);
  } catch {
    return `canonical ${canonical} is not an absolute URL`;
  }
  if (url.protocol !== "https:" || url.origin !== origin) {
    return `canonical ${canonical} is not on ${origin}`;
  }
  if (canonical.includes("?") || canonical.includes("#")) {
    return `canonical ${canonical} has a query or fragment`;
  }
  if (normalizePath(url.pathname) !== path) {
    return `canonical ${canonical} does not match page path ${path}`;
  }
  return null;
}

function checkDuplicates(
  pages: readonly PageRecord[],
  pick: (page: PageRecord) => string | null,
  code: SeoCode,
  label: string,
  emit: Emit,
): void {
  const groups = new Map<string, string[]>();
  for (const page of pages) {
    const value = pick(page);
    if (value !== null && value !== "") {
      groups.set(value, [...(groups.get(value) ?? []), page.path]);
    }
  }
  for (const [value, paths] of groups) {
    if (paths.length > 1) {
      const sorted = [...paths].sort(compare);
      for (const path of sorted) {
        emit(code, path, `${label} "${value}" repeats on ${sorted.join(", ")}`);
      }
    }
  }
}

/**
 * Finds the problems in a `robots.txt` body.
 *
 * @param robots - The fetched `robots.txt`.
 * @param origin - The site's production origin.
 * @returns One reason per problem, empty when the file is valid.
 */
export function robotsProblems(robots: FetchedText, origin: string): string[] {
  const problems: string[] = [];
  if (!robots.contentType.toLowerCase().startsWith("text/plain")) {
    problems.push(
      `content type ${robots.contentType || "(none)"} is not text/plain`,
    );
  }
  let agents: string[] | null = null;
  let lastWasAgent = false;
  let hasSitemap = false;
  const expectedSitemap = `${origin}/sitemap.xml`;
  robots.body.split(/\r?\n/).forEach((raw, index) => {
    const line = raw.replace(/#.*$/, "").trim();
    if (line === "") {
      return;
    }
    const match = /^([!#$%&'*+.^_`|~0-9A-Za-z-]+)\s*:\s*(.*)$/.exec(line);
    if (match === null) {
      problems.push(`line ${String(index + 1)} is not <field>:<value>`);
      return;
    }
    const field = (match[1] ?? "").toLowerCase();
    const value = (match[2] ?? "").trim();
    if (field === "user-agent") {
      agents = lastWasAgent && agents !== null ? [...agents, value] : [value];
      lastWasAgent = true;
      return;
    }
    lastWasAgent = false;
    if (field === "allow" || field === "disallow") {
      const group: string[] | null = agents;
      if (group === null) {
        problems.push(
          `line ${String(index + 1)} has a rule before any User-agent`,
        );
      } else if (field === "disallow" && value === "/" && group.includes("*")) {
        problems.push(`line ${String(index + 1)} disallows / for User-agent *`);
      }
      return;
    }
    if (field === "sitemap" && value === expectedSitemap) {
      hasSitemap = true;
    }
  });
  if (!hasSitemap) {
    problems.push(`no Sitemap: ${expectedSitemap} line`);
  }
  return problems;
}

function checkSitemap(report: SiteReport, emit: Emit): string[] | null {
  const { sitemap, origin } = report;
  const path = "/sitemap.xml";
  if (sitemap.status !== 200) {
    emit("SEO_SITEMAP_MISSING", path, `status ${String(sitemap.status)}`);
    return null;
  }
  const parse = sitemap.parse;
  if (parse === null || !parse.wellFormed) {
    emit("SEO_SITEMAP_INVALID", path, "not parseable XML");
    return null;
  }
  if (
    parse.rootName !== "urlset" ||
    parse.rootNamespace !== SITEMAP_NAMESPACE
  ) {
    emit(
      "SEO_SITEMAP_INVALID",
      path,
      `root is ${parse.rootName} in ${String(parse.rootNamespace)}, not urlset in ${SITEMAP_NAMESPACE}`,
    );
    return null;
  }
  if (parse.urls.length > SITEMAP_MAX_URLS) {
    emit(
      "SEO_SITEMAP_INVALID",
      path,
      `${String(parse.urls.length)} url entries is more than ${String(SITEMAP_MAX_URLS)}`,
    );
  }
  const locs: string[] = [];
  const seen = new Set<string>();
  parse.urls.forEach((entry, index) => {
    const [loc] = entry;
    if (loc === undefined || entry.length !== 1) {
      emit(
        "SEO_SITEMAP_INVALID",
        path,
        `url entry ${String(index + 1)} has ${String(entry.length)} loc elements`,
      );
      return;
    }
    if (originOf(loc) !== origin || !/^https:\/\//.test(loc)) {
      emit(
        "SEO_SITEMAP_INVALID",
        path,
        `loc ${loc} is not an absolute URL on ${origin}`,
      );
      return;
    }
    if (seen.has(loc)) {
      emit("SEO_SITEMAP_INVALID", path, `loc ${loc} repeats`);
      return;
    }
    seen.add(loc);
    locs.push(loc);
  });
  return locs;
}

function checkSitemapPages(
  report: SiteReport,
  locs: readonly string[],
  requests: ReadonlyMap<string, RequestRecord>,
  emit: Emit,
): void {
  const path = "/sitemap.xml";
  const pagesByPath = new Map(report.pages.map((page) => [page.path, page]));
  for (const loc of locs) {
    const record = requests.get(withoutFragment(loc));
    if (record === undefined) {
      continue;
    }
    if (!isHtml(record)) {
      emit("SEO_SITEMAP_INVALID", path, `loc ${loc} is not a 200 HTML page`);
      continue;
    }
    const page = pagesByPath.get(pagePath(loc) ?? "");
    const canonical =
      page?.canonicals.length === 1 ? page.canonicals[0] : undefined;
    if (canonical !== undefined && canonical !== loc) {
      emit(
        "SEO_SITEMAP_INVALID",
        path,
        `loc ${loc} differs from its page canonical ${String(canonical)}`,
      );
    }
  }
  const listed = new Set(locs);
  for (const page of report.pages) {
    const url = `${report.origin}${page.path}`;
    if (!listed.has(url)) {
      emit(
        "SEO_SITEMAP_INVALID",
        path,
        `crawled page ${url} is missing from the sitemap`,
      );
    }
  }
}

function checkCrawl(
  report: SiteReport,
  locs: readonly string[],
  requests: ReadonlyMap<string, RequestRecord>,
  emit: Emit,
): void {
  if (report.pages.length === 0) {
    emit("SEO_CRAWL_INCOMPLETE", "/", "no page was crawled");
  }
  const home = requests.get(`${report.origin}/`);
  if (home === undefined) {
    emit("SEO_CRAWL_INCOMPLETE", "/", "/ was not requested");
  } else if (!isHtml(home)) {
    emit(
      "SEO_CRAWL_INCOMPLETE",
      "/",
      `/ returned ${String(home.status)} ${home.contentType}, not 200 HTML`,
    );
  }
  for (const loc of locs) {
    if (!requests.has(withoutFragment(loc))) {
      emit(
        "SEO_CRAWL_INCOMPLETE",
        pagePath(loc) ?? loc,
        `sitemap loc ${loc} was not requested`,
      );
    }
  }
}

function checkLinks(
  report: SiteReport,
  origins: ReadonlySet<string>,
  requests: ReadonlyMap<string, RequestRecord>,
  emit: Emit,
): void {
  for (const page of report.pages) {
    const reported = new Set<string>();
    for (const link of page.links) {
      const origin = originOf(link);
      if (origin === null || !origins.has(origin) || reported.has(link)) {
        continue;
      }
      const record = requests.get(withoutFragment(link));
      const fragment = link.includes("#")
        ? link.slice(link.indexOf("#") + 1)
        : "";
      let reason: string | null = null;
      if (record === undefined) {
        reason = "was not requested";
      } else if (record.status === null || record.error !== null) {
        reason = `network error ${String(record.error)}`;
      } else if (record.status >= 400) {
        reason = `returned ${String(record.status)}`;
      } else if (
        fragment !== "" &&
        !(record.ids ?? []).includes(decodeFragment(fragment))
      ) {
        reason = `has no element with id "${fragment}"`;
      }
      if (reason !== null) {
        reported.add(link);
        emit("SEO_LINK_BROKEN", page.path, `${link} ${reason}`);
      }
    }
  }
}

const MEASURED_ORIGINS = new Set([
  "https://abindran.com",
  "https://blog.abindran.com",
]);

function isBlogOrigin(origin: string): boolean {
  return MEASURED_ORIGINS.has(origin);
}

function textOf(value: string | null | undefined): string {
  return (value ?? "").trim();
}

function repoRootFromModule(): string {
  let dir = dirname(fileURLToPath(import.meta.url));
  for (;;) {
    try {
      readFileSync(join(dir, "pnpm-workspace.yaml"));
      return dir;
    } catch {
      const parent = dirname(dir);
      if (parent === dir) {
        return resolve(".");
      }
      dir = parent;
    }
  }
}

/**
 * Returns whether `fontFamily` in the design token file has no leaves.
 *
 * @returns `true` when font file requests must fail the SEO asset budget.
 */
export function fontFamilyTokensEmpty(): boolean {
  try {
    const raw = readFileSync(
      join(repoRootFromModule(), "SDD/design/tokens/tokens.json"),
      "utf8",
    );
    const tokens = JSON.parse(raw) as {
      readonly fontFamily?: Readonly<Record<string, unknown>>;
    };
    return Object.keys(tokens.fontFamily ?? {}).length === 0;
  } catch {
    return true;
  }
}

function checkBlogSeo(site: SiteReport, emit: Emit): void {
  const blog = site.origin === "https://blog.abindran.com";
  for (const page of site.pages) {
    const graph = page.openGraph;
    const fields: readonly [string, string][] = [
      ["og:title", textOf(graph?.title)],
      ["og:description", textOf(graph?.description)],
      ["og:url", textOf(graph?.url)],
      ["og:image", textOf(graph?.image)],
      ["og:type", textOf(graph?.type)],
      ["twitter:card", textOf(graph?.twitterCard)],
      ["twitter:title", textOf(graph?.twitterTitle)],
      ["twitter:description", textOf(graph?.twitterDescription)],
      ["twitter:image", textOf(graph?.twitterImage)],
    ];
    for (const [name, value] of fields) {
      if (value === "") {
        emit("SEO_OG_MISSING", page.path, `${name} is missing`);
      }
    }
    const image = textOf(graph?.image);
    if (image !== "") {
      const fetched = site.ogImages?.[image];
      if (
        fetched === undefined ||
        fetched.status !== 200 ||
        !fetched.contentType.toLowerCase().includes("image/png") ||
        fetched.width !== 1200 ||
        fetched.height !== 630 ||
        fetched.bytes > 200 * 1024
      ) {
        emit(
          "SEO_OG_IMAGE",
          page.path,
          `og:image ${image} is not a 1200x630 PNG within 200 KiB`,
        );
      }
    }
    checkJsonLd(site.origin, page, emit);
    if (page.path === "/" && page.rssLink !== true) {
      emit("SEO_RSS_LINK_MISSING", page.path, "no RSS autodiscovery link");
    }
    if (page.lcp === undefined || page.lcp === null || page.lcp > 2500) {
      emit("SEO_CWV_LCP", page.path, `LCP ${String(page.lcp ?? "missing")} ms`);
    }
    if ((page.cls ?? 0) > 0.1) {
      emit("SEO_CWV_CLS", page.path, `CLS ${String(page.cls)}`);
    }
    if (
      blog &&
      (page.inp === undefined || page.inp === null || page.inp > 200)
    ) {
      emit("SEO_CWV_INP", page.path, `INP ${String(page.inp ?? "missing")} ms`);
    }
    if (page.path !== "/search/" && (page.scriptGzip ?? 0) > 20 * 1024) {
      emit("SEO_ASSET_BUDGET", page.path, "same-origin JS gzip exceeds 20 KiB");
    }
    if ((page.fontRequests ?? 0) > 0 && fontFamilyTokensEmpty()) {
      emit(
        "SEO_ASSET_BUDGET",
        page.path,
        "font request while fontFamily is empty",
      );
    }
    if (page.path === "/") {
      const limit = site.homepageHtmlLimit ?? 30 * 1024;
      if ((page.htmlBytes ?? 0) > limit) {
        emit(
          "SEO_ASSET_BUDGET",
          page.path,
          "homepage HTML exceeds its byte cap",
        );
      }
    }
    for (const image of page.contentImages ?? []) {
      if (
        image.bytes > 2 * 1024 * 1024 ||
        image.width === null ||
        image.height === null
      ) {
        emit(
          "SEO_ASSET_BUDGET",
          page.path,
          "content image exceeds 2 MiB or lacks dimensions",
        );
      }
    }
    const markup = page.markup;
    if (markup !== undefined) {
      if (markup.renderBlocking) {
        emit(
          "SEO_ASSET_BUDGET",
          page.path,
          "render-blocking third-party script",
        );
      }
      if (
        (markup.pagefind && page.path !== "/search/") ||
        markup.sandpack ||
        markup.godbolt
      ) {
        emit("SEO_ASSET_BUDGET", page.path, "disallowed third-party reference");
      }
      if (markup.giscus && !markup.giscusAllowed) {
        emit(
          "SEO_ASSET_BUDGET",
          page.path,
          "giscus reference is not an async body script",
        );
      }
    }
  }
  if (blog && (site.cssGzip ?? 0) > 15 * 1024) {
    emit("SEO_ASSET_BUDGET", "/", "CSS gzip exceeds 15 KiB");
  }
  if (blog) {
    checkRss(site, emit);
  }
}

function checkRss(site: SiteReport, emit: Emit): void {
  const rss = site.rss;
  if (rss === undefined || rss.status !== 200) {
    emit(
      "SEO_RSS_INVALID",
      "/rss.xml",
      `status ${String(rss?.status ?? "missing")}`,
    );
    return;
  }
  if (!rss.contentType.toLowerCase().startsWith("application/rss+xml")) {
    emit(
      "SEO_RSS_INVALID",
      "/rss.xml",
      `content type ${rss.contentType || "(none)"}`,
    );
  }
  if (!rss.body.includes("<rss") || !rss.body.includes('version="2.0"')) {
    emit("SEO_RSS_INVALID", "/rss.xml", "not RSS 2.0");
  }
  for (const match of rss.body.matchAll(/<link>([^<]*)<\/link>/g)) {
    const link = match[1] ?? "";
    if (link === `${site.origin}/`) {
      continue;
    }
    if (
      !link.startsWith(`${site.origin}/`) ||
      link.includes("?") ||
      !link.endsWith("/")
    ) {
      emit("SEO_RSS_INVALID", "/rss.xml", `item link ${link} is not canonical`);
    }
  }
}

function checkJsonLd(origin: string, page: PageRecord, emit: Emit): void {
  const scripts = page.jsonLd ?? [];
  const required = jsonLdTypes(origin, page.path);
  if (scripts.length !== 1 && (required.length > 0 || scripts.length > 1)) {
    emit(
      "SEO_JSONLD_INVALID",
      page.path,
      `${String(scripts.length)} JSON-LD scripts`,
    );
    return;
  }
  if (scripts.length === 0) {
    return;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(scripts[0] ?? "") as unknown;
  } catch {
    emit("SEO_JSONLD_INVALID", page.path, "JSON-LD is not parseable");
    return;
  }
  const nodes = graphNodes(parsed);
  for (const type of required) {
    const node = nodes.find((entry) => entry["@type"] === type);
    if (node === undefined) {
      emit("SEO_JSONLD_INVALID", page.path, `missing ${type}`);
      continue;
    }
    if (!jsonLdFields(type, node, origin)) {
      emit("SEO_JSONLD_INVALID", page.path, `${type} lacks a required field`);
    }
  }
}

function graphNodes(value: unknown): Record<string, unknown>[] {
  if (value === null || typeof value !== "object") {
    return [];
  }
  const record = value as Record<string, unknown>;
  const graph = record["@graph"];
  if (Array.isArray(graph)) {
    return graph.filter(
      (entry): entry is Record<string, unknown> =>
        entry !== null && typeof entry === "object",
    );
  }
  return [record];
}

function jsonLdTypes(origin: string, path: string): string[] {
  if (path === "/") {
    return ["Person", "WebSite"];
  }
  if (origin !== "https://blog.abindran.com") {
    return [];
  }
  if (
    /^\/posts\/[^/]+\/$/.test(path) ||
    /^\/series\/[^/]+\/[^/]+\/$/.test(path)
  ) {
    return ["BlogPosting", "BreadcrumbList"];
  }
  if (/^\/notes\/[^/]+\/$/.test(path)) {
    return ["Article", "BreadcrumbList"];
  }
  if (/^\/series\/[^/]+\/$/.test(path) || /^\/tags\/[^/]+\/$/.test(path)) {
    return ["BreadcrumbList"];
  }
  return [];
}

function jsonLdFields(
  type: string,
  node: Record<string, unknown>,
  origin: string,
): boolean {
  const text = (key: string): boolean =>
    typeof node[key] === "string" && node[key] !== "";
  if (type === "Person") {
    return (
      node["@id"] === "https://abindran.com/#person" &&
      text("name") &&
      node["url"] === "https://abindran.com/" &&
      Array.isArray(node["sameAs"])
    );
  }
  if (type === "WebSite") {
    return text("name") && node["url"] === origin;
  }
  if (type === "BlogPosting" || type === "Article") {
    const author = node["author"];
    const authorId =
      author !== null && typeof author === "object"
        ? (author as Record<string, unknown>)["@id"]
        : undefined;
    return (
      text("headline") &&
      text("description") &&
      text("datePublished") &&
      text("dateModified") &&
      authorId === "https://abindran.com/#person" &&
      text("mainEntityOfPage") &&
      text("image")
    );
  }
  if (type === "BreadcrumbList") {
    return (
      Array.isArray(node["itemListElement"]) &&
      node["itemListElement"].length > 0
    );
  }
  return true;
}

/**
 * Applies every SEO rule to a collected report.
 *
 * @param report - The crawl report for one or more sites.
 * @returns The failures, sorted by code, site, path, and detail.
 */
export function evaluateReport(report: SeoReport): SeoFailure[] {
  const failures: SeoFailure[] = [];
  const origins = new Set(report.origins);
  for (const site of report.sites) {
    const emit: Emit = (code, path, detail) => {
      failures.push({ code, site: site.site, path, detail });
    };
    const requests = new Map(
      site.requests.map((record) => [record.url, record]),
    );
    for (const page of site.pages) {
      checkPage(page, site.origin, emit);
    }
    checkDuplicates(
      site.pages,
      (page) =>
        page.titles.length === 1 ? (page.titles[0] ?? "").trim() : null,
      "SEO_TITLE_DUPLICATE",
      "title",
      emit,
    );
    checkDuplicates(
      site.pages,
      (page) =>
        page.descriptions.length === 1
          ? (page.descriptions[0] ?? "").trim()
          : null,
      "SEO_DESCRIPTION_DUPLICATE",
      "description",
      emit,
    );
    if (site.robots.status !== 200) {
      emit(
        "SEO_ROBOTS_MISSING",
        "/robots.txt",
        `status ${String(site.robots.status)}`,
      );
    } else {
      for (const problem of robotsProblems(site.robots, site.origin)) {
        emit("SEO_ROBOTS_INVALID", "/robots.txt", problem);
      }
    }
    const locs = checkSitemap(site, emit);
    checkCrawl(site, locs ?? [], requests, emit);
    if (locs !== null) {
      checkSitemapPages(site, locs, requests, emit);
    }
    checkLinks(site, origins, requests, emit);
    if (isBlogOrigin(site.origin)) {
      checkBlogSeo(site, emit);
    }
  }
  return failures.sort(
    (a, b) =>
      compare(a.code, b.code) ||
      compare(a.site, b.site) ||
      compare(a.path, b.path) ||
      compare(a.detail, b.detail),
  );
}

/**
 * Formats a failure as one output line.
 *
 * @param failure - A failure from {@link evaluateReport}.
 * @returns `<code> <site> <path> <detail>`.
 */
export function formatFailure(failure: SeoFailure): string {
  return `${failure.code} ${failure.site} ${failure.path} ${failure.detail}`;
}
