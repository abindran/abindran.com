import { readFileSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";
import { repoRoot } from "../../../blog/src/lib/entries.ts";

/**
 * Trimmed activity site config with derived configured flags.
 */
export interface ActivityConfig {
  readonly leetcodeUsername: string;
  readonly htbUserId: string;
  readonly leetcodeConfigured: boolean;
  readonly htbUserIdConfigured: boolean;
}

const CONFIG_KEYS = ["leetcodeUsername", "htbUserId"] as const;

/**
 * Resolves a data file path from an optional env override or the committed
 * default under the repository root.
 *
 * @param name - Committed file name under `apps/main/src/data`.
 * @param override - Optional override path from the environment.
 * @param cwd - Directory a relative override is resolved from.
 * @returns The absolute data file path.
 */
export function activityDataPath(
  name: string,
  override: string | undefined,
  cwd: string = process.cwd(),
): string {
  if (override !== undefined && override !== "") {
    return isAbsolute(override) ? override : resolve(cwd, override);
  }
  return join(repoRoot(cwd), "apps", "main", "src", "data", name);
}

/**
 * Resolves the activity config path.
 *
 * @param env - Environment that may set `ACTIVITY_CONFIG_PATH`.
 * @param cwd - Directory a relative override is resolved from.
 * @returns The config file path.
 */
export function activityConfigPath(
  env: NodeJS.ProcessEnv = process.env,
  cwd: string = process.cwd(),
): string {
  return activityDataPath(
    "activity-config.json",
    env["ACTIVITY_CONFIG_PATH"],
    cwd,
  );
}

/**
 * Validates and trims raw activity config JSON.
 *
 * @param raw - Parsed JSON value.
 * @param location - File path used in error messages.
 * @returns The trimmed config.
 * @throws Error when the shape is invalid or has unknown keys.
 */
export function parseActivityConfig(
  raw: unknown,
  location: string,
): ActivityConfig {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error(`activity: ${location}: config is not an object`);
  }
  const record = raw as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (!(CONFIG_KEYS as readonly string[]).includes(key)) {
      throw new Error(`activity: ${location}: unknown key ${key}`);
    }
  }
  for (const key of CONFIG_KEYS) {
    if (typeof record[key] !== "string") {
      throw new Error(`activity: ${location}: ${key} is not a string`);
    }
  }
  const leetcodeUsername = (record["leetcodeUsername"] as string).trim();
  const htbUserId = (record["htbUserId"] as string).trim();
  return {
    leetcodeUsername,
    htbUserId,
    leetcodeConfigured: leetcodeUsername !== "",
    htbUserIdConfigured: htbUserId !== "",
  };
}

/**
 * Loads the activity config without any network access.
 *
 * @param path - Config file path. Defaults honor `ACTIVITY_CONFIG_PATH`.
 * @returns The trimmed config.
 * @throws Error when the file cannot be read or is invalid.
 */
export function loadActivityConfig(
  path: string = activityConfigPath(),
): ActivityConfig {
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    throw new Error(`activity: ${path}: unreadable config`);
  }
  return parseActivityConfig(raw, path);
}
