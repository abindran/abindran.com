/**
 * Counts words in entry body text.
 *
 * @param text - The plain text of the body.
 * @returns The word count. An empty body has 0 words.
 */
export function wordCount(text: string): number {
  const trimmed = text.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

/**
 * Reading time in minutes for a body.
 *
 * @param text - The plain text of the body.
 * @returns `max(1, round(wordCount / 200))`.
 */
export function readingMinutes(text: string): number {
  return Math.max(1, Math.round(wordCount(text) / 200));
}

/**
 * Visible reading-time label.
 *
 * @param text - The plain text of the body.
 * @returns `1 min read` or `<n> min read`.
 */
export function readingLabel(text: string): string {
  const minutes = readingMinutes(text);
  return minutes === 1 ? "1 min read" : `${String(minutes)} min read`;
}
