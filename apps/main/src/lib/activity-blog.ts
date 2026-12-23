import {
  loadEntries,
  type ContentEntry,
} from "../../../blog/src/lib/entries.ts";
import { eligibleCounts } from "./activity-window.ts";

const COUNTED_KINDS: readonly ContentEntry["kind"][] = [
  "post",
  "note",
  "chapter",
];

/**
 * Counts published Posts, Notes, and Series chapters per `publishedAt` UTC
 * day inside the activity-eligible window. Drafts and series index files do
 * not count.
 *
 * @param entries - Loaded Abindran Blog entries.
 * @param windowEnd - The `YYYY-MM-DD` window end.
 * @returns Map of eligible day to published entry count.
 */
export function blogDayCounts(
  entries: readonly ContentEntry[],
  windowEnd: string,
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const entry of entries) {
    if (entry.draft || !COUNTED_KINDS.includes(entry.kind)) {
      continue;
    }
    const day = entry.publishedAt.slice(0, 10);
    counts[day] = (counts[day] ?? 0) + 1;
  }
  return eligibleCounts(counts, windowEnd);
}

/**
 * Builds the Blog day map from first-party content with no network access.
 *
 * @param windowEnd - The `YYYY-MM-DD` window end.
 * @param root - Optional blog content root. Defaults honor `BLOG_CONTENT_ROOT`.
 * @returns Map of eligible day to published entry count.
 */
export function blogActivity(
  windowEnd: string,
  root?: string,
): Record<string, number> {
  const entries = root === undefined ? loadEntries() : loadEntries(root);
  return blogDayCounts(entries, windowEnd);
}
