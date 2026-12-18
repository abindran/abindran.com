import type { Profile } from "@abindran/profile";
import { personNode } from "@abindran/profile";
import type { ContentEntry } from "./entries.ts";
import { entryPath } from "./entries.ts";

/**
 * A JSON-LD node.
 */
export type JsonNode = Record<string, unknown>;

const SITE = "https://blog.abindran.com";

/**
 * Escapes `&`, `<`, and `>` in XML text.
 *
 * @param value - The raw text.
 * @returns The escaped text.
 */
export function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/**
 * Serializes JSON with object keys in code-point order.
 *
 * @param value - Any JSON value.
 * @returns JSON text safe to embed in HTML.
 */
export function stableJson(value: unknown): string {
  return JSON.stringify(sortKeys(value)).replaceAll("<", "\\u003c");
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => sortKeys(item));
  }
  if (value !== null && typeof value === "object") {
    const source = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(source).sort((a, b) =>
      a < b ? -1 : a > b ? 1 : 0,
    )) {
      sorted[key] = sortKeys(source[key]);
    }
    return sorted;
  }
  return value;
}

/**
 * OG image file name for a page path.
 *
 * @param path - A trailing-slash page path.
 * @returns The file name under `/og/`.
 */
export function ogFileName(path: string): string {
  if (path === "/") {
    return "home.png";
  }
  const trimmed = path.replace(/^\//, "").replace(/\/$/, "");
  return `${trimmed.replaceAll("/", "--")}.png`;
}

/**
 * Absolute OG image URL for a page.
 *
 * @param origin - The site origin, without a trailing slash.
 * @param path - A trailing-slash page path.
 * @returns The `https` image URL.
 */
export function ogImageUrl(origin: string, path: string): string {
  return `${origin}/og/${ogFileName(path)}`;
}

/**
 * Homepage meta description.
 *
 * @param profile - The loaded profile.
 * @param descriptions - Descriptions already used by other pages.
 * @returns The bio when it is non-empty and unique, otherwise the default.
 */
export function homeDescription(
  profile: Profile,
  descriptions: readonly string[] = [],
): string {
  if (profile.bio !== "" && !descriptions.includes(profile.bio)) {
    return profile.bio;
  }
  return "blog.abindran.com home page.";
}

/**
 * Fixed titles and descriptions of utility pages.
 */
export const PAGE_META = {
  series: { title: "Series", description: "Published series." },
  tags: { title: "Tags", description: "Tags on published entries." },
  search: { title: "Search", description: "Search published entries." },
  checkEmail: {
    title: "Check your email",
    description: "Check your email to confirm.",
  },
  confirmed: {
    title: "Subscription confirmed",
    description: "Your subscription is confirmed.",
  },
  confirmFailed: {
    title: "Confirmation failed",
    description: "This confirmation link is not valid.",
  },
  rejected: {
    title: "Subscription not accepted",
    description: "Enter a valid email address.",
  },
  tryLater: {
    title: "Try again later",
    description: "The signup could not be sent. Try again later.",
  },
} as const;

/**
 * Title and description of a tag page.
 *
 * @param tag - The tag slug.
 * @returns The page metadata.
 */
export function tagMeta(tag: string): {
  readonly title: string;
  readonly description: string;
} {
  return { title: `Tag: ${tag}`, description: `Entries tagged ${tag}.` };
}

/**
 * WebSite node for one origin.
 *
 * @param origin - The site origin without a trailing slash.
 * @param name - The site name.
 * @returns The WebSite node.
 */
export function websiteNode(origin: string, name: string): JsonNode {
  return {
    "@type": "WebSite",
    name,
    url: origin,
  };
}

/**
 * JSON-LD graph for a homepage.
 *
 * @param profile - The loaded profile.
 * @param origin - The site origin without a trailing slash.
 * @param name - The site name.
 * @returns One graph containing Person and WebSite.
 */
export function homeGraph(
  profile: Profile,
  origin: string,
  name: string,
): JsonNode {
  return {
    "@context": "https://schema.org",
    "@graph": [personNode(profile), websiteNode(origin, name)],
  };
}

function crumb(position: number, name: string, item: string): JsonNode {
  return {
    "@type": "ListItem",
    position,
    name,
    item,
  };
}

/**
 * BreadcrumbList for an entry, series landing, or tag page.
 *
 * @param entry - The content entry, or `null` for a tag page.
 * @param tag - The tag slug when this is a tag page.
 * @returns The BreadcrumbList node.
 */
export function breadcrumbList(
  entry: ContentEntry | null,
  tag?: string,
): JsonNode {
  const home = crumb(1, "Home", `${SITE}/`);
  if (tag !== undefined) {
    return {
      "@type": "BreadcrumbList",
      itemListElement: [
        home,
        crumb(2, "Tags", `${SITE}/tags/`),
        crumb(3, `Tag: ${tag}`, `${SITE}/tags/${tag}/`),
      ],
    };
  }
  if (entry === null) {
    return { "@type": "BreadcrumbList", itemListElement: [home] };
  }
  if (entry.kind === "series") {
    return {
      "@type": "BreadcrumbList",
      itemListElement: [
        home,
        crumb(2, "Series", `${SITE}/series/`),
        crumb(3, entry.title, `${SITE}${entryPath(entry)}`),
      ],
    };
  }
  if (entry.kind === "chapter") {
    return {
      "@type": "BreadcrumbList",
      itemListElement: [
        home,
        crumb(2, "Series", `${SITE}/series/`),
        crumb(3, entry.series ?? "", `${SITE}/series/${entry.series ?? ""}/`),
        crumb(4, entry.title, `${SITE}${entryPath(entry)}`),
      ],
    };
  }
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      home,
      crumb(2, entry.title, `${SITE}${entryPath(entry)}`),
    ],
  };
}

/**
 * BlogPosting or Article node for a post, note, or chapter.
 *
 * @param entry - The content entry.
 * @param image - The absolute OG image URL.
 * @returns The node.
 */
export function entryNode(entry: ContentEntry, image: string): JsonNode {
  return {
    "@type": entry.kind === "note" ? "Article" : "BlogPosting",
    headline: entry.title,
    description: entry.description,
    datePublished: entry.publishedAt,
    dateModified: entry.updatedAt ?? entry.publishedAt,
    author: { "@id": "https://abindran.com/#person" },
    mainEntityOfPage: `${SITE}${entryPath(entry)}`,
    image,
  };
}

/**
 * One JSON-LD graph for an entry, series landing, or tag page.
 *
 * @param entry - The content entry, or `null` for a tag page.
 * @param image - The absolute OG image URL for an entry page.
 * @param tag - The tag slug when this is a tag page.
 * @returns The graph.
 */
export function pageGraph(
  entry: ContentEntry | null,
  image: string,
  tag?: string,
): JsonNode {
  const graph: JsonNode[] = [];
  if (entry !== null && entry.kind !== "series") {
    graph.push(entryNode(entry, image));
  }
  if (entry !== null || tag !== undefined) {
    graph.push(breadcrumbList(entry, tag));
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

/**
 * RSS 2.0 document for published posts, notes, and chapters.
 *
 * @param entries - Published entries that should become items.
 * @param seriesTitles - Series slug to title.
 * @returns The RSS XML.
 */
export function rssXml(
  entries: readonly ContentEntry[],
  seriesTitles: ReadonlyMap<string, string>,
): string {
  const items = entries
    .filter((entry) => entry.kind !== "series" && !entry.draft)
    .sort(
      (a, b) =>
        b.publishedAt.localeCompare(a.publishedAt) ||
        entryPath(a).localeCompare(entryPath(b)),
    )
    .map((entry) => {
      const link = `${SITE}${entryPath(entry)}`;
      const title =
        entry.kind === "chapter"
          ? `${seriesTitles.get(entry.series ?? "") ?? ""} · Part ${String(entry.order ?? 0)}: ${entry.title}`
          : entry.title;
      const pub = new Date(`${entry.publishedAt}T12:00:00Z`).toUTCString();
      return [
        "    <item>",
        `      <title>${escapeXml(title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${pub}</pubDate>`,
        `      <description>${escapeXml(entry.description)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    "  <channel>",
    "    <title>blog.abindran.com</title>",
    `    <link>${SITE}/</link>`,
    "    <description>blog.abindran.com</description>",
    `    <atom:link xmlns:atom="http://www.w3.org/2005/Atom" href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />`,
    items,
    "  </channel>",
    "</rss>",
    "",
  ]
    .filter((line) => line !== "")
    .join("\n");
}
