import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";
import {
  activityConfigPath,
  activityDataPath,
  loadActivityConfig,
} from "../../apps/main/src/lib/activity-config.ts";
import type {
  ActivitySnapshot,
  HtbSnapshot,
  LeetcodeSnapshot,
} from "../../apps/main/src/lib/activity-snapshot.ts";
import {
  eligibleCounts,
  startWeekSunday,
  utcDay,
} from "../../apps/main/src/lib/activity-window.ts";

/**
 * Exact LeetCode GraphQL endpoint the producer calls.
 */
export const LEETCODE_URL = "https://leetcode.com/graphql";

/**
 * Milliseconds each upstream request may run before it aborts.
 */
export const UPSTREAM_TIMEOUT_MS = 15_000;

/**
 * LeetCode GraphQL operation for the public submission calendar.
 */
export const LEETCODE_QUERY =
  "query userProfileCalendar($username: String!, $year: Int) { matchedUser(username: $username) { userCalendar(year: $year) { activeYears streak totalActiveDays submissionCalendar } } }";

/**
 * Hack The Box activity types that count as one solve each.
 */
export const HTB_TYPES = [
  "machine",
  "challenge",
  "fortress",
  "endgame",
] as const;

/**
 * Minimal response shape the producer reads.
 */
export interface FetchResponse {
  readonly ok: boolean;
  json(): Promise<unknown>;
}

/**
 * Injectable fetch used for every upstream call.
 */
export type FetchLike = (
  url: string,
  init: {
    readonly method: string;
    readonly headers: Readonly<Record<string, string>>;
    readonly body?: string;
    readonly signal?: AbortSignal;
  },
) => Promise<FetchResponse>;

/**
 * Producer inputs. Every field is optional and defaults to the process.
 */
export interface ProducerOptions {
  readonly env?: NodeJS.ProcessEnv;
  readonly cwd?: string;
  readonly now?: () => Date;
  readonly fetchImpl?: FetchLike;
  readonly configPath?: string;
  readonly outPath?: string;
}

/**
 * LeetCode result when the upstream calendar is not usable.
 */
export const LEETCODE_UNAVAILABLE: LeetcodeSnapshot = {
  available: false,
  streak: 0,
  totalActiveDays: 0,
  days: {},
};

/**
 * Hack The Box result when unconfigured or the upstream fails.
 */
export const HTB_UNAVAILABLE: HtbSnapshot = {
  available: false,
  limitedHistory: false,
  days: {},
};

/**
 * Builds the Hack The Box activity URL for a user id.
 *
 * @param userId - Trimmed HTB user id.
 * @returns The absolute v4 activity URL.
 */
export function htbActivityUrl(userId: string): string {
  return `https://www.hackthebox.com/api/v4/profile/activity/${encodeURIComponent(userId)}`;
}

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function nonNegativeInteger(value: unknown): number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0
    ? value
    : 0;
}

/**
 * Parses a LeetCode `submissionCalendar` into a timestamp map.
 *
 * @param value - JSON string or object of Unix seconds to counts.
 * @returns Map of Unix seconds to positive integer counts.
 * @throws Error when the value is not a JSON object.
 */
export function parseSubmissionCalendar(
  value: unknown,
): Record<string, number> {
  const parsed: unknown = typeof value === "string" ? JSON.parse(value) : value;
  const calendar = record(parsed);
  if (calendar === null) {
    throw new Error("submissionCalendar is not an object");
  }
  const result: Record<string, number> = {};
  for (const [seconds, n] of Object.entries(calendar)) {
    const count = nonNegativeInteger(n);
    if (/^\d+$/.test(seconds) && count > 0) {
      result[seconds] = count;
    }
  }
  return result;
}

/**
 * Converts a timestamp map to UTC day counts and keeps eligible days.
 *
 * @param calendar - Map of Unix seconds to counts.
 * @param windowEnd - The `YYYY-MM-DD` window end.
 * @returns Map of eligible day to summed count.
 */
export function calendarDays(
  calendar: Readonly<Record<string, number>>,
  windowEnd: string,
): Record<string, number> {
  const days: Record<string, number> = {};
  for (const [seconds, n] of Object.entries(calendar)) {
    const day = utcDay(Number(seconds) * 1000);
    days[day] = (days[day] ?? 0) + n;
  }
  return eligibleCounts(days, windowEnd);
}

/**
 * UTC years that intersect the activity-eligible window.
 *
 * @param windowEnd - The `YYYY-MM-DD` window end.
 * @returns Years from the grid start through the window end.
 */
export function windowYears(windowEnd: string): number[] {
  const first = Number(startWeekSunday(windowEnd).slice(0, 4));
  const last = Number(windowEnd.slice(0, 4));
  const years: number[] = [];
  for (let year = first; year <= last; year += 1) {
    years.push(year);
  }
  return years;
}

interface UserCalendar {
  readonly activeYears: readonly number[] | null;
  readonly streak: number;
  readonly totalActiveDays: number;
  readonly calendar: Record<string, number>;
}

async function leetcodeCalendar(
  username: string,
  year: number | null,
  fetchImpl: FetchLike,
): Promise<UserCalendar> {
  const variables = year === null ? { username } : { username, year };
  const response = await fetchImpl(LEETCODE_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      operationName: "userProfileCalendar",
      query: LEETCODE_QUERY,
      variables,
    }),
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error("LeetCode response is not OK");
  }
  const user = record(
    record(record(await response.json())?.["data"])?.["matchedUser"],
  );
  const calendar = record(user?.["userCalendar"]);
  if (calendar === null) {
    throw new Error("LeetCode calendar is missing");
  }
  const activeYears = calendar["activeYears"];
  return {
    activeYears: Array.isArray(activeYears)
      ? activeYears.filter((item): item is number => typeof item === "number")
      : null,
    streak: nonNegativeInteger(calendar["streak"]),
    totalActiveDays: nonNegativeInteger(calendar["totalActiveDays"]),
    calendar: parseSubmissionCalendar(calendar["submissionCalendar"]),
  };
}

/**
 * Fetches the public LeetCode calendar server-side. The default calendar
 * covers the current UTC year, so earlier years that intersect the window
 * are requested with a year argument and merged.
 *
 * @param username - Trimmed LeetCode username.
 * @param windowEnd - The `YYYY-MM-DD` window end.
 * @param fetchImpl - Fetch used for the request.
 * @returns The LeetCode snapshot, or the unavailable shape on any failure.
 */
export async function fetchLeetcode(
  username: string,
  windowEnd: string,
  fetchImpl: FetchLike,
): Promise<LeetcodeSnapshot> {
  try {
    const current = await leetcodeCalendar(username, null, fetchImpl);
    const merged: Record<string, number> = { ...current.calendar };
    const currentYear = Number(windowEnd.slice(0, 4));
    for (const year of windowYears(windowEnd)) {
      if (
        year === currentYear ||
        (current.activeYears !== null && !current.activeYears.includes(year))
      ) {
        continue;
      }
      const older = await leetcodeCalendar(username, year, fetchImpl);
      Object.assign(merged, older.calendar);
    }
    return {
      available: true,
      streak: current.streak,
      totalActiveDays: current.totalActiveDays,
      days: calendarDays(merged, windowEnd),
    };
  } catch {
    return LEETCODE_UNAVAILABLE;
  }
}

/**
 * Maps a Hack The Box activity payload to one UTC day per counted solve.
 *
 * @param payload - Parsed JSON response.
 * @returns Every mapped UTC day, including days outside the window.
 * @throws Error when the payload is not an object or `info` is not a list.
 */
export function mapHtbActivity(payload: unknown): string[] {
  const root = record(payload);
  if (root === null) {
    throw new Error("HTB payload is not an object");
  }
  const info = root["info"] ?? [];
  if (!Array.isArray(info)) {
    throw new Error("HTB info is not a list");
  }
  const days: string[] = [];
  for (const item of info) {
    const entry = record(item);
    if (entry === null) {
      continue;
    }
    const rawType =
      typeof entry["object_type"] === "string"
        ? entry["object_type"]
        : entry["type"];
    const date = entry["date"];
    if (
      typeof rawType !== "string" ||
      !(HTB_TYPES as readonly string[]).includes(rawType.toLowerCase()) ||
      typeof date !== "string"
    ) {
      continue;
    }
    const time = Date.parse(date);
    if (!Number.isNaN(time)) {
      days.push(utcDay(time));
    }
  }
  return days;
}

/**
 * Builds the Hack The Box snapshot from mapped solve days.
 *
 * @param mapped - Every mapped UTC day from the raw response.
 * @param windowEnd - The `YYYY-MM-DD` window end.
 * @returns Eligible day counts and the `limitedHistory` flag.
 */
export function htbFromDays(
  mapped: readonly string[],
  windowEnd: string,
): HtbSnapshot {
  const counts: Record<string, number> = {};
  for (const day of mapped) {
    counts[day] = (counts[day] ?? 0) + 1;
  }
  const oldest = [...mapped].sort()[0];
  return {
    available: true,
    limitedHistory: oldest !== undefined && oldest > startWeekSunday(windowEnd),
    days: eligibleCounts(counts, windowEnd),
  };
}

/**
 * Fetches Hack The Box activity server-side with a Bearer token.
 *
 * @param userId - Trimmed HTB user id.
 * @param token - Trimmed `HTB_APP_TOKEN`.
 * @param windowEnd - The `YYYY-MM-DD` window end.
 * @param fetchImpl - Fetch used for the request.
 * @returns The HTB snapshot, or the unavailable shape on any failure.
 */
export async function fetchHtb(
  userId: string,
  token: string,
  windowEnd: string,
  fetchImpl: FetchLike,
): Promise<HtbSnapshot> {
  try {
    const response = await fetchImpl(htbActivityUrl(userId), {
      method: "GET",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!response.ok) {
      return HTB_UNAVAILABLE;
    }
    return htbFromDays(mapHtbActivity(await response.json()), windowEnd);
  } catch {
    return HTB_UNAVAILABLE;
  }
}

/**
 * Serializes a snapshot with the Spec key order.
 *
 * @param snapshot - Snapshot to write.
 * @returns Pretty JSON with a trailing newline.
 */
export function serializeSnapshot(snapshot: ActivitySnapshot): string {
  const ordered: ActivitySnapshot = {
    generatedAt: snapshot.generatedAt,
    windowEnd: snapshot.windowEnd,
    leetcode: {
      available: snapshot.leetcode.available,
      streak: snapshot.leetcode.streak,
      totalActiveDays: snapshot.leetcode.totalActiveDays,
      days: snapshot.leetcode.days,
    },
    htb: {
      available: snapshot.htb.available,
      limitedHistory: snapshot.htb.limitedHistory,
      days: snapshot.htb.days,
    },
  };
  return `${JSON.stringify(ordered, null, 2)}\n`;
}

/**
 * Resolves the snapshot output path.
 *
 * @param env - Environment that may set `ACTIVITY_SNAPSHOT_OUT`.
 * @param cwd - Directory a relative override is resolved from.
 * @returns The output file path.
 */
export function snapshotOutPath(
  env: NodeJS.ProcessEnv = process.env,
  cwd: string = process.cwd(),
): string {
  return activityDataPath(
    "activity-snapshot.json",
    env["ACTIVITY_SNAPSHOT_OUT"],
    cwd,
  );
}

const defaultFetch: FetchLike = (url, init) => fetch(url, init);

/**
 * Produces the snapshot and writes it to disk.
 *
 * @param options - Optional injected inputs.
 * @returns The snapshot written.
 * @throws Error on config or snapshot IO failure.
 */
export async function produceSnapshot(
  options: ProducerOptions = {},
): Promise<ActivitySnapshot> {
  const env = options.env ?? process.env;
  const cwd = options.cwd ?? process.cwd();
  const fetchImpl = options.fetchImpl ?? defaultFetch;
  const config = loadActivityConfig(
    options.configPath ?? activityConfigPath(env, cwd),
  );
  const token = (env["HTB_APP_TOKEN"] ?? "").trim();
  const generated = (options.now ?? (() => new Date()))();
  const windowEnd = utcDay(generated);
  const leetcode = config.leetcodeConfigured
    ? await fetchLeetcode(config.leetcodeUsername, windowEnd, fetchImpl)
    : LEETCODE_UNAVAILABLE;
  const htb =
    config.htbUserIdConfigured && token !== ""
      ? await fetchHtb(config.htbUserId, token, windowEnd, fetchImpl)
      : HTB_UNAVAILABLE;
  const snapshot: ActivitySnapshot = {
    generatedAt: generated.toISOString(),
    windowEnd,
    leetcode,
    htb,
  };
  const out = options.outPath ?? snapshotOutPath(env, cwd);
  try {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, serializeSnapshot(snapshot));
  } catch {
    throw new Error(`activity: ${out}: cannot write snapshot`);
  }
  return snapshot;
}

/**
 * CLI entry for `snapshot.ts`.
 *
 * @param options - Optional injected inputs.
 * @param stderr - Error line writer.
 * @returns The process exit code.
 */
export async function main(
  options: ProducerOptions = {},
  stderr: (line: string) => void = (line) => process.stderr.write(line),
): Promise<number> {
  try {
    await produceSnapshot(options);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const token = ((options.env ?? process.env)["HTB_APP_TOKEN"] ?? "").trim();
    const located = message.startsWith("activity: ")
      ? message
      : `activity: snapshot: ${message}`;
    const line = located.split("\n")[0] ?? located;
    stderr(`${token === "" ? line : line.split(token).join("[redacted]")}\n`);
    return 1;
  }
}

const invoked = process.argv[1];
if (invoked !== undefined && import.meta.url === pathToFileURL(invoked).href) {
  process.exitCode = await main();
}
