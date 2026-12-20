import {
  feedCards,
  loadEntries,
  type FeedCard,
} from "../../../blog/src/lib/entries.ts";

/**
 * At most three newest Abindran Blog feed cards for the main homepage.
 *
 * @param root - Optional blog content root. Defaults honor `BLOG_CONTENT_ROOT`.
 * @returns Up to three feed cards.
 */
export function latestPosts(root?: string): readonly FeedCard[] {
  const entries = root === undefined ? loadEntries() : loadEntries(root);
  return feedCards(entries).slice(0, 3);
}
