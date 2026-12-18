import { describe, expect, test } from "vitest";
import {
  canonicalUrl,
  handleDistribute,
  secretsFromLocals,
  type DistributeBody,
} from "../../apps/blog/src/lib/distribute.ts";
import { readRepoFile } from "../helpers.ts";

const body: DistributeBody = {
  collection: "posts",
  slug: "fixture-post",
  title: "Fixture post",
  markdown: "# Hello\n\nBody",
  tags: ["linux", "systems", "extra", "more", "drop"],
  companion: "Shipping the fixture post.",
};

const now = new Date("2026-12-18T15:04:05.000Z");

function request(cookie = "abindran_csrf=token", csrf = "token"): Request {
  return new Request("http://127.0.0.1:4814/api/distribute/devto/", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      cookie,
      "x-abindran-csrf": csrf,
    },
  });
}

describe("distribute", () => {
  test("[REQ-XPOST-002] Dev.to publishes with the rebuilt canonical and does not call Hashnode", async () => {
    const calls: string[] = [];
    let outbound: unknown;
    const fetchImpl: typeof fetch = async (input, init) => {
      const url = String(input);
      calls.push(url);
      outbound = JSON.parse(String(init?.body ?? "{}"));
      return new Response(JSON.stringify({ url: "https://dev.to/a/b" }), {
        status: 201,
      });
    };
    const response = await handleDistribute({
      platform: "devto",
      request: request(),
      body,
      secrets: { DEVTO_API_KEY: "devto-secret" },
      production: false,
      fetchImpl,
      now,
    });
    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({
      mode: "api",
      status: "published",
      url: "https://dev.to/a/b",
    });
    expect(calls).toEqual(["https://dev.to/api/articles"]);
    expect(calls.some((url) => url.includes("hashnode"))).toBe(false);
    expect(outbound).toMatchObject({
      article: {
        canonical_url: "https://blog.abindran.com/posts/fixture-post/",
        tags: ["linux", "systems", "extra", "more"],
      },
    });
  });

  test("[REQ-XPOST-002] missing Dev.to secret returns copy mode with no network call", async () => {
    let called = false;
    const fetchImpl: typeof fetch = async () => {
      called = true;
      return new Response("no", { status: 500 });
    };
    const response = await handleDistribute({
      platform: "devto",
      request: request(),
      body,
      secrets: {},
      production: false,
      fetchImpl,
      now,
    });
    expect(response.status).toBe(200);
    const json = (await response.json()) as {
      mode: string;
      status: string;
      canonical_url: string;
    };
    expect(json.mode).toBe("copy");
    expect(json.status).toBe("copy");
    expect(json.canonical_url).toBe(canonicalUrl("posts", "fixture-post"));
    expect(called).toBe(false);
  });

  test("[REQ-XPOST-003] Bluesky can publish while X stays on the copy path", async () => {
    const calls: string[] = [];
    const fetchImpl: typeof fetch = async (input, init) => {
      const url = String(input);
      calls.push(url);
      if (url.includes("createSession")) {
        return new Response(
          JSON.stringify({
            did: "did:plc:test",
            accessJwt: "jwt",
            handle: "abindran.bsky.social",
          }),
          { status: 200 },
        );
      }
      if (url.includes("createRecord")) {
        const payload = JSON.parse(String(init?.body ?? "{}")) as {
          record?: { createdAt?: string };
        };
        expect(payload.record?.createdAt).toBe("2026-12-18T15:04:05Z");
        return new Response(
          JSON.stringify({
            uri: "at://did:plc:test/app.bsky.feed.post/abc123",
          }),
          { status: 200 },
        );
      }
      return new Response("no", { status: 500 });
    };
    const bluesky = await handleDistribute({
      platform: "bluesky",
      request: request(),
      body,
      secrets: {
        BLUESKY_IDENTIFIER: "abindran.bsky.social",
        BLUESKY_APP_PASSWORD: "app-pass",
      },
      production: false,
      fetchImpl,
      now,
    });
    const x = await handleDistribute({
      platform: "x",
      request: request(),
      body,
      secrets: {
        BLUESKY_IDENTIFIER: "abindran.bsky.social",
        BLUESKY_APP_PASSWORD: "app-pass",
      },
      production: false,
      fetchImpl,
      now,
    });
    expect(bluesky.status).toBe(202);
    expect(await bluesky.json()).toEqual({
      mode: "api",
      status: "published",
      url: "https://bsky.app/profile/abindran.bsky.social/post/abc123",
    });
    expect(x.status).toBe(200);
    expect(((await x.json()) as { status: string }).status).toBe("copy");
    expect(calls.some((url) => url.includes("api.x.com"))).toBe(false);
  });

  test("[REQ-XPOST-003] a Bluesky remote failure returns fallback copy text", async () => {
    const fetchImpl: typeof fetch = async () =>
      new Response("fail", { status: 500 });
    const response = await handleDistribute({
      platform: "bluesky",
      request: request(),
      body,
      secrets: {
        BLUESKY_IDENTIFIER: "abindran.bsky.social",
        BLUESKY_APP_PASSWORD: "app-pass",
      },
      production: false,
      fetchImpl,
      now,
    });
    expect(response.status).toBe(200);
    const json = (await response.json()) as {
      mode: string;
      status: string;
      text: string;
      canonical_url: string;
      error: string;
    };
    expect(json.mode).toBe("copy");
    expect(json.status).toBe("fallback");
    expect(json.text).toContain(body.companion);
    expect(json.canonical_url).toBe(
      "https://blog.abindran.com/posts/fixture-post/",
    );
    expect(json.error).not.toContain("app-pass");
  });

  test("[REQ-XPOST-002] a client canonical mismatch is rejected", async () => {
    const response = await handleDistribute({
      platform: "medium",
      request: request(),
      body: {
        ...body,
        canonical_url: "https://blog.abindran.com/posts/fixture-post",
      },
      secrets: {},
      production: false,
      now,
    });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "canonical_mismatch" });
  });

  test("[REQ-XPOST-002] unauthorized requests make no outbound call", async () => {
    let called = false;
    const fetchImpl: typeof fetch = async () => {
      called = true;
      return new Response("{}", { status: 200 });
    };
    const response = await handleDistribute({
      platform: "devto",
      request: request("abindran_csrf=a", "b"),
      body,
      secrets: { DEVTO_API_KEY: "secret" },
      production: false,
      fetchImpl,
      now,
    });
    expect(response.status).toBe(401);
    expect(called).toBe(false);
  });

  test("[REQ-XPOST-002] secrets prefer locals.runtime.env over process.env", () => {
    const fromRuntime = secretsFromLocals(
      { runtime: { env: { DEVTO_API_KEY: "from-runtime" } } },
      { DEVTO_API_KEY: "from-process" } as NodeJS.ProcessEnv,
    );
    expect(fromRuntime.DEVTO_API_KEY).toBe("from-runtime");
    const fromProcess = secretsFromLocals({}, {
      HASHNODE_TOKEN: "hash-token",
    } as NodeJS.ProcessEnv);
    expect(fromProcess.HASHNODE_TOKEN).toBe("hash-token");
    expect(fromProcess.DEVTO_API_KEY).toBeUndefined();
    const route = readRepoFile(
      "apps/blog/src/pages/api/distribute/[platform].ts",
    );
    expect(route).toContain("secretsFromLocals(context.locals)");
    expect(route).not.toContain('process.env["DEVTO_API_KEY"]');
  });

  test("[REQ-XPOST-002] chapter canonicals use series/slug once", () => {
    expect(canonicalUrl("chapters", "fixture-series/part-one")).toBe(
      "https://blog.abindran.com/series/fixture-series/part-one/",
    );
  });
});
