import { describe, expect, test } from "vitest";
import { memoryStore } from "../../apps/blog/src/lib/store.ts";
import {
  handleViewGet,
  handleViewPost,
} from "../../apps/blog/src/lib/views.ts";
import { viewCountLabel } from "../../apps/blog/src/scripts/views.ts";

const manifest = ["posts/fixture-post", "notes/fixture-note"];
const now = new Date("2026-12-18T15:04:05Z");

function post(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request("https://blog.abindran.com/api/views/", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "user-agent": "Mozilla/5.0",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("views", () => {
  test("[REQ-ANA-001] the same reader is counted once per UTC day and the store keeps no IP", async () => {
    const store = memoryStore();
    const input = {
      store,
      manifest,
      closed: false,
      now,
    };
    const first = await handleViewPost({
      ...input,
      request: post({ slug: "posts/fixture-post" }),
    });
    const second = await handleViewPost({
      ...input,
      request: post({ slug: "posts/fixture-post" }),
    });
    expect(first.status).toBe(200);
    expect(await first.json()).toEqual({ count: 1 });
    expect(second.status).toBe(200);
    expect(await second.json()).toEqual({ count: 1 });
    expect(await store.dump()).not.toContain("127.0.0.1");
  });

  test("[REQ-ANA-001] curl is a bot and a closed runtime stores nothing", async () => {
    const store = memoryStore();
    const bot = await handleViewPost({
      request: post(
        { slug: "posts/fixture-post" },
        { "user-agent": "curl/8.0" },
      ),
      store,
      manifest,
      closed: false,
      now,
    });
    expect(bot.status).toBe(204);
    expect(await store.viewCount("posts/fixture-post")).toBe(0);
    const closed = await handleViewPost({
      request: post({ slug: "posts/fixture-post" }),
      store,
      manifest,
      closed: true,
      now,
    });
    expect(closed.status).toBe(204);
    const missing = await handleViewGet(
      {
        request: new Request(
          "https://blog.abindran.com/api/views/posts/missing/",
        ),
        store,
        manifest,
        closed: false,
        now,
      },
      "posts",
      "missing",
    );
    expect(missing.status).toBe(404);
  });

  test("[REQ-ANA-002] the hidden slot is the only count markup on posts and notes", async () => {
    const { readRepoFile } = await import("../helpers.ts");
    expect(readRepoFile("apps/blog/src/components/ViewCount.astro")).toContain(
      "data-view-count",
    );
    expect(readRepoFile("apps/blog/src/components/ViewCount.astro")).toContain(
      "scripts/views.ts",
    );
    expect(readRepoFile("apps/blog/src/pages/posts/[slug].astro")).toContain(
      "ViewCount",
    );
    expect(
      readRepoFile("apps/blog/src/pages/series/[series]/[chapter].astro"),
    ).not.toContain("ViewCount");
    expect(viewCountLabel(200, { count: 3 })).toBe("3 views");
    expect(viewCountLabel(200, { count: 1 })).toBe("1 view");
    expect(viewCountLabel(204, { count: 3 })).toBeNull();
    expect(viewCountLabel(503, null)).toBeNull();
  });
});
