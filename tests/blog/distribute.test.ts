import { describe, expect, test } from "vitest";
import { communityAnnouncement } from "../../apps/blog/src/lib/community-announce.ts";
import {
  canonicalUrl,
  handleDistribute,
  publishTelegram,
  publishX,
  secretsFromLocals,
  type DistributeBody,
  type DistributeSecrets,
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

const KNOWN_AUTHORIZATION =
  'OAuth oauth_consumer_key="test_consumer_key", oauth_nonce="abcdefghijklmnopqrstuvwxyz", oauth_signature="j2Lbtv7Zrl5OHm0QCLUqFREqouI%3D", oauth_signature_method="HMAC-SHA1", oauth_timestamp="1700000000", oauth_token="test_access_token", oauth_version="1.0"';

const xSecrets: DistributeSecrets = {
  X_API_KEY: "test_consumer_key",
  X_API_SECRET: "test_consumer_secret",
  X_ACCESS_TOKEN: "test_access_token",
  X_ACCESS_TOKEN_SECRET: "test_access_token_secret",
};

const redactSecrets: DistributeSecrets = {
  X_API_KEY: "x-redact-api-key-ZZ9",
  X_API_SECRET: "x-redact-api-secret-ZZ9",
  X_ACCESS_TOKEN: "x-redact-access-token-ZZ9",
  X_ACCESS_TOKEN_SECRET: "x-redact-access-secret-ZZ9",
};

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

  test("[REQ-XAUTH-001] publishX known-vector outbound shape", async () => {
    let capturedUrl = "";
    let capturedMethod = "";
    let capturedHeaders: HeadersInit | undefined;
    let capturedBody = "";
    const fetchImpl: typeof fetch = async (input, init) => {
      capturedUrl = String(input);
      capturedMethod = String(init?.method ?? "GET");
      capturedHeaders = init?.headers;
      capturedBody = String(init?.body ?? "");
      return new Response(JSON.stringify({ data: { id: "status123" } }), {
        status: 201,
      });
    };
    const published = await publishX(
      "Hello from Abindran Blog.",
      xSecrets,
      fetchImpl,
      now,
      "abcdefghijklmnopqrstuvwxyz",
      "1700000000",
    );
    expect(published.url).toBe("https://x.com/i/web/status/status123");
    expect(capturedUrl).toBe("https://api.x.com/2/tweets");
    expect(capturedMethod).toBe("POST");
    const headers = new Headers(capturedHeaders);
    expect(headers.get("content-type")).toBe("application/json");
    expect(headers.get("authorization")).toBe(KNOWN_AUTHORIZATION);
    expect(headers.get("authorization")?.startsWith("Bearer")).toBe(false);
    expect(JSON.parse(capturedBody)).toEqual({
      text: "Hello from Abindran Blog.",
    });
  });

  test("[REQ-XAUTH-001] configured X publishes status URL on data.id", async () => {
    const fetchImpl: typeof fetch = async () =>
      new Response(JSON.stringify({ data: { id: "pub456" } }), {
        status: 201,
      });
    const response = await handleDistribute({
      platform: "x",
      request: request(),
      body,
      secrets: xSecrets,
      production: false,
      fetchImpl,
      now,
      oauthNonce: "abcdefghijklmnopqrstuvwxyz",
      oauthTimestamp: "1700000000",
    });
    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({
      mode: "api",
      status: "published",
      url: "https://x.com/i/web/status/pub456",
    });
  });

  test("[REQ-XAUTH-001] trimmed AAAAAAAAAAAAAAAA token still takes the API path", async () => {
    let called = false;
    const fetchImpl: typeof fetch = async () => {
      called = true;
      return new Response(JSON.stringify({ data: { id: "prefix789" } }), {
        status: 201,
      });
    };
    const response = await handleDistribute({
      platform: "x",
      request: request(),
      body,
      secrets: {
        ...xSecrets,
        X_ACCESS_TOKEN: "  AAAAAAAAAAAAAAAAAAAAAuser_context_token  ",
      },
      production: false,
      fetchImpl,
      now,
      oauthNonce: "abcdefghijklmnopqrstuvwxyz",
      oauthTimestamp: "1700000000",
    });
    expect(called).toBe(true);
    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({
      mode: "api",
      status: "published",
      url: "https://x.com/i/web/status/prefix789",
    });
  });

  test("[REQ-XAUTH-001] secretsFromLocals reads all four X keys", () => {
    const fromRuntime = secretsFromLocals(
      {
        runtime: {
          env: {
            X_API_KEY: "runtime-key",
            X_API_SECRET: "runtime-secret",
            X_ACCESS_TOKEN: "runtime-token",
            X_ACCESS_TOKEN_SECRET: "runtime-token-secret",
          },
        },
      },
      {
        X_API_KEY: "process-key",
        X_API_SECRET: "process-secret",
        X_ACCESS_TOKEN: "process-token",
        X_ACCESS_TOKEN_SECRET: "process-token-secret",
      } as NodeJS.ProcessEnv,
    );
    expect(fromRuntime).toEqual({
      X_API_KEY: "runtime-key",
      X_API_SECRET: "runtime-secret",
      X_ACCESS_TOKEN: "runtime-token",
      X_ACCESS_TOKEN_SECRET: "runtime-token-secret",
    });
    const fromProcess = secretsFromLocals({}, {
      X_API_KEY: "process-key",
      X_API_SECRET: "process-secret",
      X_ACCESS_TOKEN: "process-token",
      X_ACCESS_TOKEN_SECRET: "process-token-secret",
    } as NodeJS.ProcessEnv);
    expect(fromProcess).toEqual({
      X_API_KEY: "process-key",
      X_API_SECRET: "process-secret",
      X_ACCESS_TOKEN: "process-token",
      X_ACCESS_TOKEN_SECRET: "process-token-secret",
    });
  });

  test.each([
    {
      label: "missing X_API_KEY",
      secrets: {
        X_API_SECRET: "s",
        X_ACCESS_TOKEN: "t",
        X_ACCESS_TOKEN_SECRET: "ts",
      },
    },
    {
      label: "empty X_API_SECRET",
      secrets: {
        X_API_KEY: "k",
        X_API_SECRET: "",
        X_ACCESS_TOKEN: "t",
        X_ACCESS_TOKEN_SECRET: "ts",
      },
    },
    {
      label: "whitespace X_ACCESS_TOKEN",
      secrets: {
        X_API_KEY: "k",
        X_API_SECRET: "s",
        X_ACCESS_TOKEN: "   ",
        X_ACCESS_TOKEN_SECRET: "ts",
      },
    },
    {
      label: "whitespace X_ACCESS_TOKEN_SECRET",
      secrets: {
        X_API_KEY: "k",
        X_API_SECRET: "s",
        X_ACCESS_TOKEN: "t",
        X_ACCESS_TOKEN_SECRET: "\t  ",
      },
    },
  ])(
    "[REQ-XAUTH-002] $label returns copy with no outbound X call",
    async ({ secrets }) => {
      let called = false;
      const fetchImpl: typeof fetch = async () => {
        called = true;
        return new Response("{}", { status: 200 });
      };
      const response = await handleDistribute({
        platform: "x",
        request: request(),
        body,
        secrets,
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
    },
  );

  test("[REQ-XAUTH-002] remote 401 fallback redacts secrets and OAuth material", async () => {
    const fetchImpl: typeof fetch = async () =>
      new Response("unauthorized", { status: 401 });
    const response = await handleDistribute({
      platform: "x",
      request: request(),
      body,
      secrets: redactSecrets,
      production: false,
      fetchImpl,
      now,
      oauthNonce: "abcdefghijklmnopqrstuvwxyz",
      oauthTimestamp: "1700000000",
    });
    expect(response.status).toBe(200);
    const json = (await response.json()) as {
      mode: string;
      status: string;
      error: string;
      text: string;
      canonical_url: string;
    };
    expect(json.mode).toBe("copy");
    expect(json.status).toBe("fallback");
    expect(json.error).toBe("x 401");
    expect(json.text).toContain(body.companion);
    expect(json.canonical_url).toBe(
      "https://blog.abindran.com/posts/fixture-post/",
    );
    for (const secret of Object.values(redactSecrets)) {
      expect(json.error).not.toContain(secret ?? "");
    }
    expect(json.error).not.toContain("OAuth ");
    expect(json.error).not.toContain("j2Lbtv7Zrl5OHm0QCLUqFREqouI");
  });

  test("[REQ-XAUTH-002] missing data.id fallback redacts secrets", async () => {
    const fetchImpl: typeof fetch = async () =>
      new Response(JSON.stringify({ data: {} }), { status: 201 });
    const response = await handleDistribute({
      platform: "x",
      request: request(),
      body,
      secrets: redactSecrets,
      production: false,
      fetchImpl,
      now,
      oauthNonce: "abcdefghijklmnopqrstuvwxyz",
      oauthTimestamp: "1700000000",
    });
    expect(response.status).toBe(200);
    const json = (await response.json()) as {
      mode: string;
      status: string;
      error: string;
    };
    expect(json.mode).toBe("copy");
    expect(json.status).toBe("fallback");
    expect(json.error).toBe("x missing id");
    for (const secret of Object.values(redactSecrets)) {
      expect(json.error).not.toContain(secret ?? "");
    }
    expect(json.error).not.toContain("OAuth ");
  });

  test("[REQ-XAUTH-002] companion over 280 code points is over_limit with no outbound", async () => {
    let called = false;
    const fetchImpl: typeof fetch = async () => {
      called = true;
      return new Response("{}", { status: 200 });
    };
    const response = await handleDistribute({
      platform: "x",
      request: request(),
      body: { ...body, companion: "x".repeat(281) },
      secrets: xSecrets,
      production: false,
      fetchImpl,
      now,
    });
    expect(response.status).toBe(400);
    const json = (await response.json()) as {
      error: string;
      text: string;
      canonical_url: string;
    };
    expect(json.error).toBe("over_limit");
    expect(json.canonical_url).toBe(
      "https://blog.abindran.com/posts/fixture-post/",
    );
    expect(json.text).toContain("x".repeat(281));
    expect(called).toBe(false);
  });

  test("[REQ-XAUTH-002] mismatched CSRF returns 401 with no outbound X call", async () => {
    let called = false;
    const fetchImpl: typeof fetch = async () => {
      called = true;
      return new Response("{}", { status: 200 });
    };
    const response = await handleDistribute({
      platform: "x",
      request: request("abindran_csrf=a", "b"),
      body,
      secrets: xSecrets,
      production: false,
      fetchImpl,
      now,
    });
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "unauthorized" });
    expect(called).toBe(false);
  });

  test("[REQ-XAUTH-002] Bluesky publishes while X unconfigured stays copy", async () => {
    const calls: string[] = [];
    const fetchImpl: typeof fetch = async (input) => {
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
        return new Response(
          JSON.stringify({
            uri: "at://did:plc:test/app.bsky.feed.post/indep",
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
    expect(((await bluesky.json()) as { status: string }).status).toBe(
      "published",
    );
    expect(x.status).toBe(200);
    expect(((await x.json()) as { status: string }).status).toBe("copy");
    expect(calls.some((url) => url.includes("api.x.com"))).toBe(false);
  });

  const telegramSecrets: DistributeSecrets = {
    TELEGRAM_BOT_TOKEN: "tele-bot-token-ZZ9",
    TELEGRAM_CHAT_ID: "@abindran_channel",
  };

  const telegramAnnouncementBody: DistributeBody = {
    collection: "posts",
    slug: "ship-notes",
    title: "Ship notes",
    markdown: "# Ship\n\nBody",
    tags: ["linux"],
    companion: "Hook",
  };

  const telegramAnnouncement = communityAnnouncement({
    title: "Ship notes",
    companion: "Hook",
    canonical: "https://blog.abindran.com/posts/ship-notes/",
    tags: ["linux"],
  });

  test("[REQ-TELE-001] publishTelegram outbound shape and username success URL", async () => {
    let capturedUrl = "";
    let capturedBody = "";
    let capturedHeaders: HeadersInit | undefined;
    const fetchImpl: typeof fetch = async (input, init) => {
      capturedUrl = String(input);
      capturedBody = String(init?.body ?? "");
      capturedHeaders = init?.headers;
      return new Response(
        JSON.stringify({
          ok: true,
          result: {
            message_id: 42,
            chat: { username: "abindran_channel" },
          },
        }),
        { status: 200 },
      );
    };
    const published = await publishTelegram(
      telegramAnnouncement,
      telegramSecrets,
      fetchImpl,
    );
    expect(published.url).toBe("https://t.me/abindran_channel/42");
    expect(capturedUrl.endsWith("/sendMessage")).toBe(true);
    expect(capturedUrl).toBe(
      "https://api.telegram.org/bottele-bot-token-ZZ9/sendMessage",
    );
    expect(new Headers(capturedHeaders).get("content-type")).toBe(
      "application/json",
    );
    const outbound = JSON.parse(capturedBody) as Record<string, unknown>;
    expect(outbound).toEqual({
      chat_id: "@abindran_channel",
      text: telegramAnnouncement,
    });
    expect(outbound).not.toHaveProperty("parse_mode");
  });

  test("[REQ-TELE-001] configured Telegram publishes private chat success URL", async () => {
    const fetchImpl: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          ok: true,
          result: {
            message_id: 7,
            chat: { id: -1001234567890 },
          },
        }),
        { status: 200 },
      );
    const response = await handleDistribute({
      platform: "telegram",
      request: request(),
      body: telegramAnnouncementBody,
      secrets: {
        TELEGRAM_BOT_TOKEN: "tele-bot-token-ZZ9",
        TELEGRAM_CHAT_ID: "-100999",
      },
      production: false,
      fetchImpl,
      now,
    });
    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({
      mode: "api",
      status: "published",
      url: "https://t.me/c/1234567890/7",
    });
  });

  test("[REQ-TELE-001] padded Telegram secrets trim for Bot API chat_id and token path", async () => {
    let capturedUrl = "";
    let capturedBody = "";
    const fetchImpl: typeof fetch = async (input, init) => {
      capturedUrl = String(input);
      capturedBody = String(init?.body ?? "");
      return new Response(
        JSON.stringify({
          ok: true,
          result: {
            message_id: 42,
            chat: { username: "abindran_channel" },
          },
        }),
        { status: 200 },
      );
    };
    const response = await handleDistribute({
      platform: "telegram",
      request: request(),
      body: telegramAnnouncementBody,
      secrets: {
        TELEGRAM_BOT_TOKEN: "  tele-bot-token-ZZ9  ",
        TELEGRAM_CHAT_ID: "  @abindran_channel  ",
      },
      production: false,
      fetchImpl,
      now,
    });
    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({
      mode: "api",
      status: "published",
      url: "https://t.me/abindran_channel/42",
    });
    expect(capturedUrl).toBe(
      "https://api.telegram.org/bottele-bot-token-ZZ9/sendMessage",
    );
    expect(JSON.parse(capturedBody)).toEqual({
      chat_id: "@abindran_channel",
      text: telegramAnnouncement,
    });
  });

  test("[REQ-TELE-001] secretsFromLocals reads Telegram keys from runtime then process", () => {
    const fromRuntime = secretsFromLocals(
      {
        runtime: {
          env: {
            TELEGRAM_BOT_TOKEN: "runtime-token",
            TELEGRAM_CHAT_ID: "runtime-chat",
          },
        },
      },
      {
        TELEGRAM_BOT_TOKEN: "process-token",
        TELEGRAM_CHAT_ID: "process-chat",
      } as NodeJS.ProcessEnv,
    );
    expect(fromRuntime.TELEGRAM_BOT_TOKEN).toBe("runtime-token");
    expect(fromRuntime.TELEGRAM_CHAT_ID).toBe("runtime-chat");
    const fromProcess = secretsFromLocals({}, {
      TELEGRAM_BOT_TOKEN: "process-token",
      TELEGRAM_CHAT_ID: "process-chat",
    } as NodeJS.ProcessEnv);
    expect(fromProcess.TELEGRAM_BOT_TOKEN).toBe("process-token");
    expect(fromProcess.TELEGRAM_CHAT_ID).toBe("process-chat");
  });

  test.each([
    {
      label: "missing TELEGRAM_BOT_TOKEN",
      secrets: { TELEGRAM_CHAT_ID: "@channel" },
    },
    {
      label: "empty TELEGRAM_CHAT_ID",
      secrets: { TELEGRAM_BOT_TOKEN: "token", TELEGRAM_CHAT_ID: "" },
    },
    {
      label: "whitespace TELEGRAM_BOT_TOKEN",
      secrets: { TELEGRAM_BOT_TOKEN: "   ", TELEGRAM_CHAT_ID: "@channel" },
    },
    {
      label: "whitespace TELEGRAM_CHAT_ID",
      secrets: { TELEGRAM_BOT_TOKEN: "token", TELEGRAM_CHAT_ID: "\t  " },
    },
  ])(
    "[REQ-TELE-002] $label returns copy with no outbound Telegram call",
    async ({ secrets }) => {
      let called = false;
      const fetchImpl: typeof fetch = async () => {
        called = true;
        return new Response("{}", { status: 200 });
      };
      const response = await handleDistribute({
        platform: "telegram",
        request: request(),
        body: telegramAnnouncementBody,
        secrets,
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
      };
      expect(json.mode).toBe("copy");
      expect(json.status).toBe("copy");
      expect(json.text).toBe(telegramAnnouncement);
      expect(json.canonical_url).toBe(
        "https://blog.abindran.com/posts/ship-notes/",
      );
      expect(called).toBe(false);
    },
  );

  test("[REQ-TELE-002] remote 401 fallback redacts secrets and bot URL", async () => {
    const fetchImpl: typeof fetch = async () =>
      new Response("unauthorized", { status: 401 });
    const response = await handleDistribute({
      platform: "telegram",
      request: request(),
      body: telegramAnnouncementBody,
      secrets: telegramSecrets,
      production: false,
      fetchImpl,
      now,
    });
    expect(response.status).toBe(200);
    const json = (await response.json()) as {
      mode: string;
      status: string;
      error: string;
      text: string;
    };
    expect(json.mode).toBe("copy");
    expect(json.status).toBe("fallback");
    expect(json.error).toBe("telegram 401");
    expect(json.text).toBe(telegramAnnouncement);
    expect(json.error).not.toContain("tele-bot-token-ZZ9");
    expect(json.error).not.toContain("@abindran_channel");
    expect(json.error).not.toContain("api.telegram.org/bot");
  });

  test("[REQ-TELE-002] ok false and missing result return redacted fallback", async () => {
    const notOk: typeof fetch = async () =>
      new Response(JSON.stringify({ ok: false }), { status: 200 });
    const notOkResponse = await handleDistribute({
      platform: "telegram",
      request: request(),
      body: telegramAnnouncementBody,
      secrets: telegramSecrets,
      production: false,
      fetchImpl: notOk,
      now,
    });
    expect(notOkResponse.status).toBe(200);
    expect(((await notOkResponse.json()) as { error: string }).error).toBe(
      "telegram not ok",
    );

    const missingResult: typeof fetch = async () =>
      new Response(JSON.stringify({ ok: true }), { status: 200 });
    const missing = await handleDistribute({
      platform: "telegram",
      request: request(),
      body: telegramAnnouncementBody,
      secrets: telegramSecrets,
      production: false,
      fetchImpl: missingResult,
      now,
    });
    expect(missing.status).toBe(200);
    const json = (await missing.json()) as { error: string };
    expect(json.error).toBe("telegram not ok");
    expect(json.error).not.toContain("tele-bot-token-ZZ9");
  });

  test("[REQ-TELE-002] thrown fetch with token-bearing URL is redacted", async () => {
    const fetchImpl: typeof fetch = async () => {
      throw new Error(
        "fetch failed https://api.telegram.org/bottele-bot-token-ZZ9/sendMessage chat @abindran_channel",
      );
    };
    const response = await handleDistribute({
      platform: "telegram",
      request: request(),
      body: telegramAnnouncementBody,
      secrets: telegramSecrets,
      production: false,
      fetchImpl,
      now,
    });
    expect(response.status).toBe(200);
    const json = (await response.json()) as {
      mode: string;
      status: string;
      error: string;
    };
    expect(json.mode).toBe("copy");
    expect(json.status).toBe("fallback");
    expect(json.error).toBe("telegram request failed");
    expect(json.error).not.toContain("tele-bot-token-ZZ9");
    expect(json.error).not.toContain("@abindran_channel");
    expect(json.error).not.toContain("api.telegram.org/bot");
  });

  test("[REQ-TELE-002] announcement over 4096 is over_limit with no outbound", async () => {
    let called = false;
    const fetchImpl: typeof fetch = async () => {
      called = true;
      return new Response("{}", { status: 200 });
    };
    const longCompanion = "x".repeat(5000);
    const response = await handleDistribute({
      platform: "telegram",
      request: request(),
      body: { ...telegramAnnouncementBody, companion: longCompanion, tags: [] },
      secrets: telegramSecrets,
      production: false,
      fetchImpl,
      now,
    });
    expect(response.status).toBe(400);
    const json = (await response.json()) as {
      error: string;
      text: string;
      canonical_url: string;
    };
    expect(json.error).toBe("over_limit");
    expect(json.canonical_url).toBe(
      "https://blog.abindran.com/posts/ship-notes/",
    );
    expect(json.text).toContain(longCompanion);
    expect(called).toBe(false);
  });

  test("[REQ-TELE-002] announcement of exactly 4096 code points takes the API path", async () => {
    const prefix = "Ship notes\n\n";
    const suffix = "\n\nhttps://blog.abindran.com/posts/ship-notes/";
    const companion = "x".repeat(4096 - prefix.length - suffix.length);
    const announcement = `${prefix}${companion}${suffix}`;
    expect([...announcement].length).toBe(4096);
    let called = false;
    const fetchImpl: typeof fetch = async () => {
      called = true;
      return new Response(
        JSON.stringify({
          ok: true,
          result: { message_id: 1, chat: { username: "abindran_channel" } },
        }),
        { status: 200 },
      );
    };
    const response = await handleDistribute({
      platform: "telegram",
      request: request(),
      body: {
        ...telegramAnnouncementBody,
        companion,
        tags: [],
      },
      secrets: telegramSecrets,
      production: false,
      fetchImpl,
      now,
    });
    expect(called).toBe(true);
    expect(response.status).toBe(202);
  });

  test("[REQ-TELE-002] announcement of 4097 code points is over_limit", async () => {
    const prefix = "Ship notes\n\n";
    const suffix = "\n\nhttps://blog.abindran.com/posts/ship-notes/";
    const companion = "x".repeat(4097 - prefix.length - suffix.length);
    let called = false;
    const fetchImpl: typeof fetch = async () => {
      called = true;
      return new Response("{}", { status: 200 });
    };
    const response = await handleDistribute({
      platform: "telegram",
      request: request(),
      body: {
        ...telegramAnnouncementBody,
        companion,
        tags: [],
      },
      secrets: telegramSecrets,
      production: false,
      fetchImpl,
      now,
    });
    expect(response.status).toBe(400);
    expect(((await response.json()) as { error: string }).error).toBe(
      "over_limit",
    );
    expect(called).toBe(false);
  });

  test("[REQ-WAHELP-001] WhatsApp stays copy for over-length announcement", async () => {
    const longCompanion = "x".repeat(5000);
    const response = await handleDistribute({
      platform: "whatsapp",
      request: request(),
      body: {
        ...telegramAnnouncementBody,
        companion: longCompanion,
        tags: [],
      },
      secrets: {},
      production: false,
      now,
    });
    expect(response.status).toBe(200);
    const json = (await response.json()) as {
      mode: string;
      status: string;
      text: string;
    };
    expect(json.mode).toBe("copy");
    expect(json.status).toBe("copy");
    expect(json.text).toContain(longCompanion);
  });

  test("[REQ-TELE-002] mismatched CSRF returns 401 with no outbound Telegram call", async () => {
    let called = false;
    const fetchImpl: typeof fetch = async () => {
      called = true;
      return new Response("{}", { status: 200 });
    };
    const response = await handleDistribute({
      platform: "telegram",
      request: request("abindran_csrf=a", "b"),
      body: telegramAnnouncementBody,
      secrets: telegramSecrets,
      production: false,
      fetchImpl,
      now,
    });
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "unauthorized" });
    expect(called).toBe(false);
  });

  test("[REQ-TELE-002] production without Keystatic cookie returns 401", async () => {
    let called = false;
    const fetchImpl: typeof fetch = async () => {
      called = true;
      return new Response("{}", { status: 200 });
    };
    const response = await handleDistribute({
      platform: "telegram",
      request: new Request(
        "https://blog.abindran.com/api/distribute/telegram/",
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            cookie: "abindran_csrf=token",
            "x-abindran-csrf": "token",
          },
        },
      ),
      body: telegramAnnouncementBody,
      secrets: telegramSecrets,
      production: true,
      fetchImpl,
      now,
    });
    expect(response.status).toBe(401);
    expect(called).toBe(false);
  });

  test("[REQ-TELE-002] Bluesky publishes while Telegram unconfigured stays copy", async () => {
    const calls: string[] = [];
    const fetchImpl: typeof fetch = async (input) => {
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
        return new Response(
          JSON.stringify({
            uri: "at://did:plc:test/app.bsky.feed.post/tele-indep",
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
    const telegram = await handleDistribute({
      platform: "telegram",
      request: request(),
      body: telegramAnnouncementBody,
      secrets: {
        BLUESKY_IDENTIFIER: "abindran.bsky.social",
        BLUESKY_APP_PASSWORD: "app-pass",
      },
      production: false,
      fetchImpl,
      now,
    });
    expect(bluesky.status).toBe(202);
    expect(((await bluesky.json()) as { status: string }).status).toBe(
      "published",
    );
    expect(telegram.status).toBe(200);
    expect(((await telegram.json()) as { status: string }).status).toBe("copy");
    expect(calls.some((url) => url.includes("api.telegram.org"))).toBe(false);
  });

  test("[REQ-WAHELP-001] WhatsApp returns copy with announcement and no WhatsApp host call", async () => {
    const calls: string[] = [];
    const fetchImpl: typeof fetch = async (input) => {
      calls.push(String(input));
      return new Response("{}", { status: 200 });
    };
    const response = await handleDistribute({
      platform: "whatsapp",
      request: request(),
      body: telegramAnnouncementBody,
      secrets: telegramSecrets,
      production: false,
      fetchImpl,
      now,
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      mode: "copy",
      status: "copy",
      text: telegramAnnouncement,
      canonical_url: "https://blog.abindran.com/posts/ship-notes/",
    });
    expect(calls).toEqual([]);
  });
});
