import {
  communityAnnouncement,
  telegramMessageUrl,
} from "./community-announce.ts";
import { buildOAuthAuthorizationHeader, oauthNonce } from "./x-oauth.ts";

/**
 * Platforms that accept a distribute request.
 */
export const PLATFORMS = [
  "devto",
  "hashnode",
  "medium",
  "x",
  "linkedin",
  "bluesky",
  "reddit",
  "telegram",
  "whatsapp",
] as const;

/**
 * One distribute platform id.
 */
export type Platform = (typeof PLATFORMS)[number];

/**
 * Body accepted by `POST /api/distribute/<platform>/`.
 */
export interface DistributeBody {
  readonly collection: "posts" | "notes" | "chapters";
  readonly slug: string;
  readonly title: string;
  readonly markdown: string;
  readonly tags: readonly string[];
  readonly companion: string;
  readonly canonical_url?: string;
}

/**
 * Secrets used by direct API platforms.
 */
export interface DistributeSecrets {
  readonly DEVTO_API_KEY?: string;
  readonly HASHNODE_TOKEN?: string;
  readonly HASHNODE_PUBLICATION_ID?: string;
  readonly X_API_KEY?: string;
  readonly X_API_SECRET?: string;
  readonly X_ACCESS_TOKEN?: string;
  readonly X_ACCESS_TOKEN_SECRET?: string;
  readonly BLUESKY_IDENTIFIER?: string;
  readonly BLUESKY_APP_PASSWORD?: string;
  readonly TELEGRAM_BOT_TOKEN?: string;
  readonly TELEGRAM_CHAT_ID?: string;
}

const SECRET_KEYS = [
  "DEVTO_API_KEY",
  "HASHNODE_TOKEN",
  "HASHNODE_PUBLICATION_ID",
  "X_API_KEY",
  "X_API_SECRET",
  "X_ACCESS_TOKEN",
  "X_ACCESS_TOKEN_SECRET",
  "BLUESKY_IDENTIFIER",
  "BLUESKY_APP_PASSWORD",
  "TELEGRAM_BOT_TOKEN",
  "TELEGRAM_CHAT_ID",
] as const satisfies readonly (keyof DistributeSecrets)[];

function readSecret(
  env: Record<string, unknown> | undefined,
  key: keyof DistributeSecrets,
): string | undefined {
  const value = env?.[key];
  return typeof value === "string" && value !== "" ? value : undefined;
}

/**
 * Reads distribute secrets from Cloudflare `locals.runtime.env`,
 * falling back to `process.env` for local and CI.
 *
 * @param locals - `context.locals` from the API route.
 * @param processEnv - Node process env used as fallback.
 * @returns The configured secret bag.
 */
export function secretsFromLocals(
  locals: unknown,
  processEnv: NodeJS.ProcessEnv = process.env,
): DistributeSecrets {
  const runtime = (locals as { runtime?: { env?: Record<string, unknown> } })
    .runtime;
  const out: {
    -readonly [K in keyof DistributeSecrets]?: string;
  } = {};
  for (const key of SECRET_KEYS) {
    const value =
      readSecret(runtime?.env, key) ??
      readSecret(processEnv as Record<string, unknown>, key);
    if (value !== undefined) {
      out[key] = value;
    }
  }
  return out;
}

/**
 * Options for a distribute call.
 */
export interface DistributeInput {
  readonly platform: string;
  readonly request: Request;
  readonly body: DistributeBody;
  readonly secrets: DistributeSecrets;
  readonly production: boolean;
  readonly fetchImpl?: typeof fetch;
  readonly now?: Date;
  readonly oauthNonce?: string;
  readonly oauthTimestamp?: string;
}

/**
 * Counts Unicode code points.
 *
 * @param text - The text to count.
 * @returns The code-point length.
 */
export function codePoints(text: string): number {
  return [...text].length;
}

/**
 * Counts grapheme clusters with `Intl.Segmenter`.
 *
 * @param text - The text to count.
 * @returns The grapheme count.
 */
export function graphemes(text: string): number {
  const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
  return [...segmenter.segment(text)].length;
}

/**
 * Rebuilds the canonical URL for a collection and slug.
 *
 * @param collection - The content collection.
 * @param slug - The entry slug, or `series/chapter` for chapters.
 * @returns The trailing-slash canonical URL.
 */
export function canonicalUrl(
  collection: DistributeBody["collection"],
  slug: string,
): string {
  if (collection === "posts") {
    return `https://blog.abindran.com/posts/${slug}/`;
  }
  if (collection === "notes") {
    return `https://blog.abindran.com/notes/${slug}/`;
  }
  return `https://blog.abindran.com/series/${slug}/`;
}

/**
 * Article copy text for cross-post platforms.
 *
 * @param title - The entry title.
 * @param markdown - The entry markdown.
 * @param canonical - The rebuilt canonical URL.
 * @returns The copy-ready article text.
 */
export function articleCopy(
  title: string,
  markdown: string,
  canonical: string,
): string {
  return `${title}\n\n${markdown}\n\n${canonical}`;
}

/**
 * Companion copy text with the canonical URL appended when missing.
 *
 * @param companion - The companion text.
 * @param canonical - The rebuilt canonical URL.
 * @returns The companion text that includes the canonical URL.
 */
export function companionCopy(companion: string, canonical: string): string {
  if (companion.includes(canonical)) {
    return companion;
  }
  return `${companion}\n${canonical}`;
}

/**
 * Preview limits and button labels per platform.
 */
export const PLATFORM_META = {
  devto: {
    label: "Dev.to",
    button: "Cross-post",
    mode: "article",
    limit: 128,
  },
  hashnode: {
    label: "Hashnode",
    button: "Cross-post",
    mode: "article",
    limit: 150,
  },
  medium: {
    label: "Medium",
    button: "Copy",
    mode: "article",
    limit: null,
  },
  x: { label: "X", button: "Post", mode: "companion", limit: 280 },
  linkedin: {
    label: "LinkedIn",
    button: "Copy",
    mode: "companion",
    limit: 3000,
  },
  bluesky: {
    label: "Bluesky",
    button: "Post",
    mode: "companion",
    limit: 300,
  },
  reddit: {
    label: "Reddit",
    button: "Copy",
    mode: "article",
    limit: 300,
  },
  telegram: {
    label: "Telegram",
    button: "Post",
    mode: "announcement",
    limit: 4096,
  },
  whatsapp: {
    label: "WhatsApp",
    button: "Copy",
    mode: "announcement",
    limit: null,
  },
} as const;

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
    },
  });
}

function parseCookies(header: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (header === null || header === "") {
    return out;
  }
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index < 0) {
      continue;
    }
    const key = part.slice(0, index).trim();
    out[key] = part.slice(index + 1).trim();
  }
  return out;
}

/**
 * Returns whether the request passes CSRF and session rules.
 *
 * @param request - The incoming request.
 * @param production - Whether the runtime is production.
 * @returns True when the request may distribute.
 */
export function authorizeDistribute(
  request: Request,
  production: boolean,
): boolean {
  const cookies = parseCookies(request.headers.get("cookie"));
  const csrf = request.headers.get("x-abindran-csrf");
  if (csrf === null || csrf === "" || cookies["abindran_csrf"] !== csrf) {
    return false;
  }
  const host = new URL(request.url).hostname;
  if (!production) {
    return host === "127.0.0.1" || host === "localhost";
  }
  return Object.keys(cookies).some(
    (name) => name.startsWith("keystatic") || name.includes("keystatic"),
  );
}

function isPlatform(value: string): value is Platform {
  return (PLATFORMS as readonly string[]).includes(value);
}

function copyOnly(platform: Platform): boolean {
  return (
    platform === "medium" ||
    platform === "linkedin" ||
    platform === "reddit" ||
    platform === "whatsapp"
  );
}

function secretsPresent(
  platform: Platform,
  secrets: DistributeSecrets,
): boolean {
  if (platform === "devto") {
    return Boolean(secrets.DEVTO_API_KEY);
  }
  if (platform === "hashnode") {
    return Boolean(secrets.HASHNODE_TOKEN && secrets.HASHNODE_PUBLICATION_ID);
  }
  if (platform === "x") {
    const keys = [
      secrets.X_API_KEY,
      secrets.X_API_SECRET,
      secrets.X_ACCESS_TOKEN,
      secrets.X_ACCESS_TOKEN_SECRET,
    ] as const;
    return keys.every(
      (value) => typeof value === "string" && value.trim() !== "",
    );
  }
  if (platform === "bluesky") {
    return Boolean(secrets.BLUESKY_IDENTIFIER && secrets.BLUESKY_APP_PASSWORD);
  }
  if (platform === "telegram") {
    const token = secrets.TELEGRAM_BOT_TOKEN;
    const chatId = secrets.TELEGRAM_CHAT_ID;
    return (
      typeof token === "string" &&
      token.trim() !== "" &&
      typeof chatId === "string" &&
      chatId.trim() !== ""
    );
  }
  return false;
}

function overApiLimit(
  platform: Platform,
  title: string,
  companion: string,
  announcement: string,
): boolean {
  if (platform === "devto") {
    return codePoints(title) > 128;
  }
  if (platform === "hashnode") {
    return codePoints(title) > 150;
  }
  if (platform === "x") {
    return codePoints(companion) > 280;
  }
  if (platform === "bluesky") {
    return graphemes(companion) > 300;
  }
  if (platform === "telegram") {
    return codePoints(announcement) > 4096;
  }
  return false;
}

async function publishDevto(
  body: DistributeBody,
  canonical: string,
  secrets: DistributeSecrets,
  fetchImpl: typeof fetch,
): Promise<{ readonly url: string }> {
  const response = await fetchImpl("https://dev.to/api/articles", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "api-key": secrets.DEVTO_API_KEY ?? "",
    },
    body: JSON.stringify({
      article: {
        title: body.title,
        body_markdown: body.markdown,
        canonical_url: canonical,
        published: true,
        tags: body.tags.slice(0, 4),
      },
    }),
  });
  if (!response.ok) {
    throw new Error(`devto ${response.status}`);
  }
  const data = (await response.json()) as { url?: string };
  if (typeof data.url !== "string" || data.url === "") {
    throw new Error("devto missing url");
  }
  return { url: data.url };
}

async function publishHashnode(
  body: DistributeBody,
  canonical: string,
  secrets: DistributeSecrets,
  fetchImpl: typeof fetch,
): Promise<{ readonly url: string }> {
  const response = await fetchImpl("https://gql.hashnode.com", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${secrets.HASHNODE_TOKEN ?? ""}`,
    },
    body: JSON.stringify({
      query:
        "mutation PublishPost($input: PublishPostInput!) { publishPost(input: $input) { post { url } } }",
      variables: {
        input: {
          publicationId: secrets.HASHNODE_PUBLICATION_ID,
          title: body.title,
          contentMarkdown: body.markdown,
          originalArticleURL: canonical,
          tags: body.tags.map((slug) => ({ slug })),
        },
      },
    }),
    redirect: "follow",
  });
  if (!response.ok) {
    throw new Error(`hashnode ${response.status}`);
  }
  const data = (await response.json()) as {
    errors?: unknown[];
    data?: { publishPost?: { post?: { url?: string } } };
  };
  if (Array.isArray(data.errors) && data.errors.length > 0) {
    throw new Error("hashnode errors");
  }
  const url = data.data?.publishPost?.post?.url;
  if (typeof url !== "string" || url === "") {
    throw new Error("hashnode missing url");
  }
  return { url };
}

/**
 * Posts companion text to X under OAuth 1.0a User Context.
 *
 * @param companion - Companion text to post.
 * @param secrets - Distribute secrets with four X OAuth values.
 * @param fetchImpl - Fetch implementation.
 * @param now - Clock used for the OAuth timestamp when not overridden.
 * @param oauthNonceOverride - Optional fixed nonce for tests.
 * @param oauthTimestampOverride - Optional fixed timestamp for tests.
 * @returns The published status URL.
 */
export async function publishX(
  companion: string,
  secrets: DistributeSecrets,
  fetchImpl: typeof fetch,
  now: Date,
  oauthNonceOverride?: string,
  oauthTimestampOverride?: string,
): Promise<{ readonly url: string }> {
  const consumerKey = (secrets.X_API_KEY ?? "").trim();
  const consumerSecret = (secrets.X_API_SECRET ?? "").trim();
  const accessToken = (secrets.X_ACCESS_TOKEN ?? "").trim();
  const accessTokenSecret = (secrets.X_ACCESS_TOKEN_SECRET ?? "").trim();
  const authorization = await buildOAuthAuthorizationHeader({
    consumerKey,
    consumerSecret,
    accessToken,
    accessTokenSecret,
    method: "POST",
    url: "https://api.x.com/2/tweets",
    oauthNonce: oauthNonceOverride ?? oauthNonce(),
    oauthTimestamp:
      oauthTimestampOverride ?? String(Math.floor(now.getTime() / 1000)),
  });
  const response = await fetchImpl("https://api.x.com/2/tweets", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization,
    },
    body: JSON.stringify({ text: companion }),
  });
  if (!response.ok) {
    throw new Error(`x ${response.status}`);
  }
  const data = (await response.json()) as { data?: { id?: string } };
  const id = data.data?.id;
  if (typeof id !== "string" || id === "") {
    throw new Error("x missing id");
  }
  return { url: `https://x.com/i/web/status/${id}` };
}

async function publishBluesky(
  companion: string,
  secrets: DistributeSecrets,
  fetchImpl: typeof fetch,
  now: Date,
): Promise<{ readonly url: string }> {
  const sessionResponse = await fetchImpl(
    "https://bsky.social/xrpc/com.atproto.server.createSession",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        identifier: secrets.BLUESKY_IDENTIFIER,
        password: secrets.BLUESKY_APP_PASSWORD,
      }),
    },
  );
  if (!sessionResponse.ok) {
    throw new Error(`bluesky session ${sessionResponse.status}`);
  }
  const session = (await sessionResponse.json()) as {
    did?: string;
    accessJwt?: string;
    handle?: string;
  };
  if (
    typeof session.did !== "string" ||
    typeof session.accessJwt !== "string" ||
    typeof session.handle !== "string"
  ) {
    throw new Error("bluesky session incomplete");
  }
  const createdAt = now.toISOString().replace(/\.\d{3}Z$/, "Z");
  const recordResponse = await fetchImpl(
    "https://bsky.social/xrpc/com.atproto.repo.createRecord",
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${session.accessJwt}`,
      },
      body: JSON.stringify({
        repo: session.did,
        collection: "app.bsky.feed.post",
        record: {
          $type: "app.bsky.feed.post",
          text: companion,
          createdAt,
        },
      }),
    },
  );
  if (!recordResponse.ok) {
    throw new Error(`bluesky record ${recordResponse.status}`);
  }
  const record = (await recordResponse.json()) as { uri?: string };
  if (typeof record.uri !== "string" || record.uri === "") {
    throw new Error("bluesky missing uri");
  }
  const rkey = record.uri.split("/").pop() ?? "";
  return { url: `https://bsky.app/profile/${session.handle}/post/${rkey}` };
}

/**
 * Posts community announcement text to Telegram via Bot API `sendMessage`.
 *
 * @param announcement - Community announcement text to post.
 * @param secrets - Distribute secrets with Telegram token and chat id.
 * @param fetchImpl - Fetch implementation.
 * @returns The published message or chat URL.
 */
export async function publishTelegram(
  announcement: string,
  secrets: DistributeSecrets,
  fetchImpl: typeof fetch,
): Promise<{ readonly url: string }> {
  const token = (secrets.TELEGRAM_BOT_TOKEN ?? "").trim();
  const chatId = (secrets.TELEGRAM_CHAT_ID ?? "").trim();
  const endpoint = `https://api.telegram.org/bot${token}/sendMessage`;
  let response: Response;
  try {
    response = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: announcement,
      }),
    });
  } catch {
    throw new Error("telegram request failed");
  }
  if (!response.ok) {
    throw new Error(`telegram ${response.status}`);
  }
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("telegram not ok");
  }
  if (
    payload === null ||
    typeof payload !== "object" ||
    Array.isArray(payload)
  ) {
    throw new Error("telegram not ok");
  }
  const record = payload as Record<string, unknown>;
  if (record["ok"] !== true) {
    throw new Error("telegram not ok");
  }
  const result = record["result"];
  if (result === null || typeof result !== "object" || Array.isArray(result)) {
    throw new Error("telegram not ok");
  }
  return { url: telegramMessageUrl(result, chatId) };
}

/**
 * Handles one platform distribute request.
 *
 * @param input - Platform, body, secrets, and auth context.
 * @returns The HTTP response.
 */
export async function handleDistribute(
  input: DistributeInput,
): Promise<Response> {
  if (!isPlatform(input.platform)) {
    return new Response(null, { status: 404 });
  }
  if (!authorizeDistribute(input.request, input.production)) {
    return json(401, { error: "unauthorized" });
  }
  const { body } = input;
  if (
    body.markdown.length > 100000 ||
    body.companion.length > 10000 ||
    !["posts", "notes", "chapters"].includes(body.collection) ||
    typeof body.slug !== "string" ||
    body.slug === "" ||
    typeof body.title !== "string" ||
    !Array.isArray(body.tags)
  ) {
    return json(400, { error: "invalid_body" });
  }
  const canonical = canonicalUrl(body.collection, body.slug);
  if (body.canonical_url !== undefined && body.canonical_url !== canonical) {
    return json(400, { error: "canonical_mismatch" });
  }
  const article = articleCopy(body.title, body.markdown, canonical);
  const companion = companionCopy(body.companion, canonical);
  const announcement = communityAnnouncement({
    title: body.title,
    companion: body.companion,
    canonical,
    tags: body.tags,
  });
  const mode = PLATFORM_META[input.platform].mode;
  const text =
    mode === "article"
      ? article
      : mode === "announcement"
        ? announcement
        : companion;
  if (
    copyOnly(input.platform) ||
    !secretsPresent(input.platform, input.secrets)
  ) {
    return json(200, {
      mode: "copy",
      status: "copy",
      text,
      canonical_url: canonical,
    });
  }
  if (overApiLimit(input.platform, body.title, companion, announcement)) {
    return json(400, {
      error: "over_limit",
      text,
      canonical_url: canonical,
    });
  }
  const fetchImpl = input.fetchImpl ?? fetch;
  const now = input.now ?? new Date();
  try {
    let published: { readonly url: string };
    if (input.platform === "devto") {
      published = await publishDevto(body, canonical, input.secrets, fetchImpl);
    } else if (input.platform === "hashnode") {
      published = await publishHashnode(
        body,
        canonical,
        input.secrets,
        fetchImpl,
      );
    } else if (input.platform === "x") {
      published = await publishX(
        companion,
        input.secrets,
        fetchImpl,
        now,
        input.oauthNonce,
        input.oauthTimestamp,
      );
    } else if (input.platform === "telegram") {
      published = await publishTelegram(announcement, input.secrets, fetchImpl);
    } else {
      published = await publishBluesky(
        companion,
        input.secrets,
        fetchImpl,
        now,
      );
    }
    return json(202, {
      mode: "api",
      status: "published",
      url: published.url,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "distribute failed";
    return json(200, {
      mode: "copy",
      status: "fallback",
      text,
      canonical_url: canonical,
      error: message,
    });
  }
}

/**
 * Parses a distribute JSON body.
 *
 * @param raw - The request text.
 * @returns The body or null when invalid.
 */
export function parseDistributeBody(raw: string): DistributeBody | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return null;
  }
  const record = parsed as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  const allowed = [
    "canonical_url",
    "collection",
    "companion",
    "markdown",
    "slug",
    "tags",
    "title",
  ];
  if (keys.some((key) => !allowed.includes(key))) {
    return null;
  }
  if (
    typeof record["collection"] !== "string" ||
    typeof record["slug"] !== "string" ||
    typeof record["title"] !== "string" ||
    typeof record["markdown"] !== "string" ||
    typeof record["companion"] !== "string" ||
    !Array.isArray(record["tags"]) ||
    !record["tags"].every((tag) => typeof tag === "string")
  ) {
    return null;
  }
  const body: DistributeBody = {
    collection: record["collection"] as DistributeBody["collection"],
    slug: record["slug"],
    title: record["title"],
    markdown: record["markdown"],
    tags: record["tags"] as string[],
    companion: record["companion"],
  };
  if (typeof record["canonical_url"] === "string") {
    return { ...body, canonical_url: record["canonical_url"] };
  }
  return body;
}
