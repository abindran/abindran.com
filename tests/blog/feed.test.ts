import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { feedCards, loadEntries } from "../../apps/blog/src/lib/entries.ts";
import { ROOT } from "../helpers.ts";

const entries = loadEntries(join(ROOT, "tests/fixtures/blog-content"));

describe("feed", () => {
  test("[REQ-BLOG-001] fixture cards are the series, the post, and the note", () => {
    const cards = feedCards(entries);
    expect(cards.map((card) => card.title)).toEqual([
      "Fixture series",
      "Fixture post",
      "Fixture note",
    ]);
    expect(cards[0]).toMatchObject({
      kind: "series",
      date: "2026-12-18",
      chapters: 3,
    });
    expect(cards.map((card) => card.title)).not.toContain("Fixture draft");
  });

  test("[REQ-BLOG-001] an empty root has no cards", () => {
    expect(feedCards([])).toEqual([]);
  });
});
