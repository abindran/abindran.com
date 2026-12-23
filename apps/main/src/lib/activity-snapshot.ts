import { readFileSync } from "node:fs";
import { activityDataPath } from "./activity-config.ts";

/**
 * Map of UTC day `YYYY-MM-DD` to a positive activity count.
 */
export type DayCounts = Readonly<Record<string, number>>;

/**
 * LeetCode part of the committed snapshot.
 */
export interface LeetcodeSnapshot {
  readonly available: boolean;
  readonly streak: number;
  readonly totalActiveDays: number;
  readonly days: DayCounts;
}

/**
 * Hack The Box part of the committed snapshot.
 */
export interface HtbSnapshot {
  readonly available: boolean;
  readonly limitedHistory: boolean;
  readonly days: DayCounts;
}

/**
 * Committed activity snapshot the static build embeds.
 */
export interface ActivitySnapshot {
  readonly generatedAt: string;
  readonly windowEnd: string;
  readonly leetcode: LeetcodeSnapshot;
  readonly htb: HtbSnapshot;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/;

/**
 * Checks for a valid UTC calendar day string.
 *
 * @param value - Candidate value.
 * @returns Whether the value is a real `YYYY-MM-DD` day.
 */
export function isUtcDay(value: unknown): value is string {
  if (typeof value !== "string" || !DAY.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/**
 * Resolves the activity snapshot path.
 *
 * @param env - Environment that may set `ACTIVITY_SNAPSHOT_PATH`.
 * @param cwd - Directory a relative override is resolved from.
 * @returns The snapshot file path.
 */
export function activitySnapshotPath(
  env: NodeJS.ProcessEnv = process.env,
  cwd: string = process.cwd(),
): string {
  return activityDataPath(
    "activity-snapshot.json",
    env["ACTIVITY_SNAPSHOT_PATH"],
    cwd,
  );
}

function fail(location: string, reason: string): never {
  throw new Error(`activity: ${location}: ${reason}`);
}

function object(
  value: unknown,
  location: string,
  field: string,
): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    fail(location, `${field} is not an object`);
  }
  return value as Record<string, unknown>;
}

function boolean(value: unknown, location: string, field: string): boolean {
  if (typeof value !== "boolean") {
    fail(location, `${field} is not a boolean`);
  }
  return value;
}

function count(value: unknown, location: string, field: string): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    fail(location, `${field} is not a non-negative integer`);
  }
  return value;
}

function days(value: unknown, location: string, field: string): DayCounts {
  const record = object(value, location, field);
  const result: Record<string, number> = {};
  for (const [day, n] of Object.entries(record)) {
    if (!isUtcDay(day)) {
      fail(location, `${field} has invalid day ${day}`);
    }
    if (count(n, location, `${field}.${day}`) < 1) {
      fail(location, `${field}.${day} is not a positive integer`);
    }
    result[day] = n as number;
  }
  return result;
}

/**
 * Validates raw snapshot JSON.
 *
 * @param raw - Parsed JSON value.
 * @param location - File path used in error messages.
 * @returns The typed snapshot.
 * @throws Error when the shape is invalid.
 */
export function parseActivitySnapshot(
  raw: unknown,
  location: string,
): ActivitySnapshot {
  const root = object(raw, location, "snapshot");
  const generatedAt = root["generatedAt"];
  if (typeof generatedAt !== "string" || !INSTANT.test(generatedAt)) {
    fail(location, "generatedAt is not an ISO-8601 UTC instant");
  }
  const windowEnd = root["windowEnd"];
  if (!isUtcDay(windowEnd)) {
    fail(location, "windowEnd is not a UTC day");
  }
  const leetcode = object(root["leetcode"], location, "leetcode");
  const htb = object(root["htb"], location, "htb");
  return {
    generatedAt,
    windowEnd,
    leetcode: {
      available: boolean(leetcode["available"], location, "leetcode.available"),
      streak: count(leetcode["streak"], location, "leetcode.streak"),
      totalActiveDays: count(
        leetcode["totalActiveDays"],
        location,
        "leetcode.totalActiveDays",
      ),
      days: days(leetcode["days"], location, "leetcode.days"),
    },
    htb: {
      available: boolean(htb["available"], location, "htb.available"),
      limitedHistory: boolean(
        htb["limitedHistory"],
        location,
        "htb.limitedHistory",
      ),
      days: days(htb["days"], location, "htb.days"),
    },
  };
}

/**
 * Loads the committed activity snapshot without any network access.
 *
 * @param path - Snapshot file path. Defaults honor `ACTIVITY_SNAPSHOT_PATH`.
 * @returns The typed snapshot.
 * @throws Error when the file cannot be read or is invalid.
 */
export function loadActivitySnapshot(
  path: string = activitySnapshotPath(),
): ActivitySnapshot {
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    throw new Error(`activity: ${path}: unreadable snapshot`);
  }
  return parseActivitySnapshot(raw, path);
}
