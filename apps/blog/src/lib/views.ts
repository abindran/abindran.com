import {
  clientIp,
  isBot,
  isPrefetch,
  rateKey,
  windowStart,
  type Store,
} from "./store.ts";

const SLUG = /^(posts|notes)\/[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Inputs for a view request.
 */
export interface ViewRequest {
  readonly request: Request;
  readonly store: Store;
  readonly manifest: readonly string[];
  readonly closed: boolean;
  readonly now?: Date;
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
    },
  });
}

function empty(status: number): Response {
  return new Response(null, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

async function burst(
  store: Store,
  request: Request,
  now: Date,
): Promise<boolean> {
  const key = rateKey([
    clientIp(request.headers),
    request.headers.get("user-agent") ?? "",
  ]);
  return store.allow(
    "views-burst",
    key,
    windowStart("views-burst", now),
    30,
    now,
  );
}

/**
 * Handles `POST /api/views/`.
 *
 * @param input - The request and store.
 * @returns The HTTP response.
 */
export async function handleViewPost(input: ViewRequest): Promise<Response> {
  const now = input.now ?? new Date();
  if (input.closed) {
    return empty(204);
  }
  if (!(await burst(input.store, input.request, now))) {
    return json(429, { error: "rate_limited" });
  }
  const agent = input.request.headers.get("user-agent");
  if (isBot(agent) || isPrefetch(input.request.headers)) {
    return empty(204);
  }
  const type = input.request.headers.get("content-type") ?? "";
  if (type.split(";")[0]?.trim().toLowerCase() !== "application/json") {
    return json(415, { error: "invalid_body" });
  }
  const raw = await input.request.text();
  if (raw.length > 1024) {
    return json(400, { error: "invalid_body" });
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    return json(400, { error: "invalid_body" });
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return json(400, { error: "invalid_body" });
  }
  const record = parsed as Record<string, unknown>;
  if (Object.keys(record).length !== 1 || !("slug" in record)) {
    return json(400, { error: "invalid_body" });
  }
  const slug = record["slug"];
  if (typeof slug !== "string" || !SLUG.test(slug)) {
    return json(400, { error: "invalid_slug" });
  }
  if (!input.manifest.includes(slug)) {
    return json(404, { error: "not_found" });
  }
  const dayKey = rateKey([clientIp(input.request.headers), agent ?? "", slug]);
  const allowed = await input.store.allow(
    "views-day",
    dayKey,
    windowStart("views-day", now),
    1,
    now,
  );
  const count = allowed
    ? await input.store.incrementView(slug)
    : await input.store.viewCount(slug);
  return json(200, { count });
}

/**
 * Handles `GET /api/views/<collection>/<slug>/`.
 *
 * @param input - The request and store.
 * @param collection - The `posts` or `notes` segment.
 * @param leaf - The entry slug.
 * @returns The HTTP response.
 */
export async function handleViewGet(
  input: ViewRequest,
  collection: string,
  leaf: string,
): Promise<Response> {
  const now = input.now ?? new Date();
  if (input.closed) {
    return json(200, { count: 0 });
  }
  if (!(await burst(input.store, input.request, now))) {
    return json(429, { error: "rate_limited" });
  }
  const slug = `${collection}/${leaf}`;
  if (!SLUG.test(slug)) {
    return json(400, { error: "invalid_slug" });
  }
  if (!input.manifest.includes(slug)) {
    return json(404, { error: "not_found" });
  }
  return json(200, { count: await input.store.viewCount(slug) });
}
