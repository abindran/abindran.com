import { createHash, randomBytes } from "node:crypto";

/**
 * UTC timestamp `YYYY-MM-DDTHH:MM:SSZ`.
 *
 * @param date - The instant.
 * @returns The timestamp.
 */
export function stamp(date: Date): string {
  return date.toISOString().replace(/\.\d{3}Z$/, "Z");
}

/**
 * First 32 hex characters of SHA-256 over the parts joined by newlines.
 *
 * @param parts - Key material.
 * @returns The rate-limit key.
 */
export function rateKey(parts: readonly string[]): string {
  return createHash("sha256")
    .update(parts.join("\n"))
    .digest("hex")
    .slice(0, 32);
}

/**
 * SHA-256 hex of a confirmation token.
 *
 * @param token - The raw token.
 * @returns The stored hash.
 */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Creates a 32-byte base64url token without padding.
 *
 * @returns The token.
 */
export function createToken(): string {
  return randomBytes(32).toString("base64url");
}

const BOT_PARTS = [
  "bot",
  "crawl",
  "spider",
  "slurp",
  "preview",
  "wget",
  "curl",
  "python-requests",
  "facebookexternalhit",
  "whatsapp",
  "telegrambot",
  "slackbot",
  "discordbot",
  "pingdom",
  "uptimerobot",
] as const;

/**
 * Whether a user agent is treated as a bot.
 *
 * @param userAgent - The header value, or `null` when it is missing.
 * @returns `true` when the client is a bot.
 */
export function isBot(userAgent: string | null): boolean {
  if (userAgent === null || userAgent.trim() === "") {
    return true;
  }
  const lower = userAgent.toLowerCase();
  return BOT_PARTS.some((part) => lower.includes(part));
}

/**
 * Whether the request is a prefetch.
 *
 * @param headers - The request headers.
 * @returns `true` when `Purpose` or `Sec-Purpose` contains `prefetch`.
 */
export function isPrefetch(headers: Headers): boolean {
  const value = `${headers.get("purpose") ?? ""} ${headers.get("sec-purpose") ?? ""}`;
  return value.toLowerCase().includes("prefetch");
}

/**
 * Client address used only as rate-limit key material.
 *
 * @param headers - The request headers.
 * @returns `CF-Connecting-IP`, or `127.0.0.1` when that header is missing.
 */
export function clientIp(headers: Headers): string {
  const value = headers.get("cf-connecting-ip");
  return value === null || value === "" ? "127.0.0.1" : value;
}

/**
 * `window_start` for a rate-limit bucket.
 *
 * @param bucket - The bucket name.
 * @param now - The request time.
 * @returns The UTC window floor.
 */
export function windowStart(bucket: string, now: Date): string {
  if (bucket.endsWith("-day")) {
    return `${stamp(now).slice(0, 10)}T00:00:00Z`;
  }
  if (bucket === "newsletter-hour") {
    return stamp(new Date(Math.floor(now.getTime() / 3_600_000) * 3_600_000));
  }
  return stamp(new Date(Math.floor(now.getTime() / 60_000) * 60_000));
}

/**
 * A newsletter subscriber row.
 */
export interface Subscriber {
  readonly status: "pending" | "confirmed";
  readonly createdAt: string;
  readonly confirmedAt: string | null;
}

/**
 * A confirmation token row.
 */
export interface TokenRow {
  readonly email: string;
  readonly expiresAt: string;
}

/**
 * Persistence used by the view and newsletter handlers.
 */
export interface Store {
  viewCount(slug: string): Promise<number>;
  incrementView(slug: string): Promise<number>;
  allow(
    bucket: string,
    keyHash: string,
    windowStart: string,
    limit: number,
    now: Date,
  ): Promise<boolean>;
  subscriber(email: string): Promise<Subscriber | null>;
  saveSubscriber(email: string, row: Subscriber): Promise<void>;
  token(hash: string): Promise<TokenRow | null>;
  saveToken(hash: string, row: TokenRow): Promise<void>;
  deleteToken(hash: string): Promise<void>;
  hasFreshToken(email: string, now: string): Promise<boolean>;
  dump(): Promise<string>;
}

interface RateRow {
  count: number;
  windowStart: string;
}

/**
 * In-memory store used in dev and CI.
 *
 * @returns A store that resets when the process exits.
 */
export function memoryStore(): Store {
  const views = new Map<string, number>();
  const rates = new Map<string, RateRow>();
  const people = new Map<string, Subscriber>();
  const tokens = new Map<string, TokenRow>();
  return {
    async viewCount(slug) {
      return views.get(slug) ?? 0;
    },
    async incrementView(slug) {
      const next = (views.get(slug) ?? 0) + 1;
      views.set(slug, next);
      return next;
    },
    async allow(bucket, keyHash, start, limit, now) {
      const cutoff = now.getTime() - 48 * 60 * 60 * 1000;
      for (const [key, row] of rates) {
        const time = Date.parse(row.windowStart);
        if (Number.isNaN(time) || time < cutoff) {
          rates.delete(key);
        }
      }
      const id = `${bucket}\n${keyHash}\n${start}`;
      const row = rates.get(id) ?? { count: 0, windowStart: start };
      if (row.count >= limit) {
        rates.set(id, row);
        return false;
      }
      row.count += 1;
      rates.set(id, row);
      return true;
    },
    async subscriber(email) {
      return people.get(email) ?? null;
    },
    async saveSubscriber(email, row) {
      people.set(email, row);
    },
    async token(hash) {
      return tokens.get(hash) ?? null;
    },
    async saveToken(hash, row) {
      tokens.set(hash, row);
    },
    async deleteToken(hash) {
      tokens.delete(hash);
    },
    async hasFreshToken(email, now) {
      for (const row of tokens.values()) {
        if (row.email === email && row.expiresAt > now) {
          return true;
        }
      }
      return false;
    },
    async dump() {
      return JSON.stringify({
        views: [...views.entries()],
        rates: [...rates.entries()],
        people: [...people.entries()],
        tokens: [...tokens.keys()],
      });
    },
  };
}

let shared: Store | null = null;

/**
 * Process-wide memory store for the dev server.
 *
 * @returns The shared store.
 */
export function sharedMemoryStore(): Store {
  shared ??= memoryStore();
  return shared;
}

/**
 * Store that writes nothing.
 *
 * @returns A closed store.
 */
export function closedStore(): Store {
  return {
    async viewCount() {
      return 0;
    },
    async incrementView() {
      return 0;
    },
    async allow() {
      return false;
    },
    async subscriber() {
      return null;
    },
    async saveSubscriber() {
      return undefined;
    },
    async token() {
      return null;
    },
    async saveToken() {
      return undefined;
    },
    async deleteToken() {
      return undefined;
    },
    async hasFreshToken() {
      return false;
    },
    async dump() {
      return "{}";
    },
  };
}

interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  all<T>(): Promise<{ results?: T[] }>;
  run(): Promise<unknown>;
  first<T>(): Promise<T | null>;
}

/**
 * The subset of D1 the handlers use.
 */
export interface D1Database {
  prepare(sql: string): D1Statement;
}

/**
 * D1 adapter for the `DB` binding.
 *
 * @param db - The binding.
 * @returns A store that runs the schema SQL.
 */
export function d1Store(db: D1Database): Store {
  return {
    async viewCount(slug) {
      const row = await db
        .prepare("SELECT count FROM views WHERE slug = ?")
        .bind(slug)
        .first<{ count: number }>();
      return row?.count ?? 0;
    },
    async incrementView(slug) {
      await db
        .prepare(
          "INSERT INTO views (slug, count) VALUES (?, 1) ON CONFLICT(slug) DO UPDATE SET count = count + 1",
        )
        .bind(slug)
        .run();
      return this.viewCount(slug);
    },
    async allow(bucket, keyHash, start, limit, now) {
      const cutoff = stamp(new Date(now.getTime() - 48 * 60 * 60 * 1000));
      await db
        .prepare("DELETE FROM rate_limits WHERE window_start < ?")
        .bind(cutoff)
        .run();
      const row = await db
        .prepare(
          "SELECT count FROM rate_limits WHERE bucket = ? AND key_hash = ? AND window_start = ?",
        )
        .bind(bucket, keyHash, start)
        .first<{ count: number }>();
      const count = row?.count ?? 0;
      if (count >= limit) {
        return false;
      }
      await db
        .prepare(
          "INSERT INTO rate_limits (bucket, key_hash, window_start, count) VALUES (?, ?, ?, 1) ON CONFLICT(bucket, key_hash, window_start) DO UPDATE SET count = count + 1",
        )
        .bind(bucket, keyHash, start)
        .run();
      return true;
    },
    async subscriber(email) {
      return db
        .prepare(
          "SELECT status, created_at, confirmed_at FROM newsletter_subscribers WHERE email = ?",
        )
        .bind(email)
        .first<{
          status: "pending" | "confirmed";
          created_at: string;
          confirmed_at: string | null;
        }>()
        .then((row) =>
          row === null
            ? null
            : {
                status: row.status,
                createdAt: row.created_at,
                confirmedAt: row.confirmed_at,
              },
        );
    },
    async saveSubscriber(email, row) {
      await db
        .prepare(
          "INSERT INTO newsletter_subscribers (email, status, created_at, confirmed_at) VALUES (?, ?, ?, ?) ON CONFLICT(email) DO UPDATE SET status = excluded.status, confirmed_at = excluded.confirmed_at",
        )
        .bind(email, row.status, row.createdAt, row.confirmedAt)
        .run();
    },
    async token(hash) {
      const row = await db
        .prepare(
          "SELECT email, expires_at FROM newsletter_tokens WHERE token_hash = ?",
        )
        .bind(hash)
        .first<{ email: string; expires_at: string }>();
      return row === null
        ? null
        : { email: row.email, expiresAt: row.expires_at };
    },
    async saveToken(hash, row) {
      await db
        .prepare(
          "INSERT INTO newsletter_tokens (token_hash, email, expires_at) VALUES (?, ?, ?) ON CONFLICT(token_hash) DO UPDATE SET email = excluded.email, expires_at = excluded.expires_at",
        )
        .bind(hash, row.email, row.expiresAt)
        .run();
    },
    async deleteToken(hash) {
      await db
        .prepare("DELETE FROM newsletter_tokens WHERE token_hash = ?")
        .bind(hash)
        .run();
    },
    async hasFreshToken(email, now) {
      const row = await db
        .prepare(
          "SELECT token_hash FROM newsletter_tokens WHERE email = ? AND expires_at > ? LIMIT 1",
        )
        .bind(email, now)
        .first<{ token_hash: string }>();
      return row !== null;
    },
    async dump() {
      return "{}";
    },
  };
}
