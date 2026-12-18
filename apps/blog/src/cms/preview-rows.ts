import {
  codePoints,
  companionCopy,
  canonicalUrl,
  graphemes,
  PLATFORM_META,
  PLATFORMS,
  type Platform,
} from "../lib/distribute.ts";

/**
 * Inputs for building CMS platform preview rows.
 */
export interface PreviewInput {
  readonly collection: "posts" | "notes" | "chapters";
  readonly slug: string;
  readonly title: string;
  readonly companion: string;
  readonly body?: string;
}

/**
 * One platform row in the preview drawer.
 */
export interface PreviewRow {
  readonly platform: Platform;
  readonly label: string;
  readonly button: string;
  readonly countLabel: string;
  readonly canonical: string;
  readonly overLimit: boolean;
}

/**
 * Builds the seven preview rows for the CMS drawer.
 *
 * @param input - The draft fields used for counts and the canonical URL.
 * @returns One row per platform.
 */
export function previewRows(input: PreviewInput): PreviewRow[] {
  const canonical = canonicalUrl(input.collection, input.slug || "entry");
  const payloadCompanion = companionCopy(input.companion, canonical);
  return PLATFORMS.map((platform) => {
    const meta = PLATFORM_META[platform];
    let count = 0;
    let limit: number | null = meta.limit;
    let payloadCount = 0;
    if (platform === "x" || platform === "linkedin") {
      count = codePoints(input.companion);
      payloadCount = codePoints(payloadCompanion);
    } else if (platform === "bluesky") {
      count = graphemes(input.companion);
      payloadCount = graphemes(payloadCompanion);
    } else if (platform === "reddit") {
      count = codePoints(input.title);
      payloadCount = count;
      limit = 300;
    } else if (platform === "medium") {
      count = codePoints(input.title);
      payloadCount = count;
      limit = null;
    } else {
      count = codePoints(input.title);
      payloadCount = count;
    }
    const redditBodyOver =
      platform === "reddit" && codePoints(input.body ?? "") > 10000;
    const overLimit =
      (limit !== null &&
        (platform === "x" || platform === "linkedin" || platform === "bluesky"
          ? payloadCount > limit
          : count > limit)) ||
      redditBodyOver;
    const countLabel =
      platform === "medium"
        ? String(count)
        : limit === null
          ? String(count)
          : `${String(count)}/${String(limit)}`;
    return {
      platform,
      label: meta.label,
      button: overLimit && meta.button !== "Copy" ? "Copy" : meta.button,
      countLabel,
      canonical,
      overLimit,
    };
  });
}
