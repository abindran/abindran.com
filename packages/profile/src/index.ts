import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";

/**
 * The site profile shared by both apps.
 */
export interface Profile {
  readonly name: string;
  readonly bio: string;
  readonly sameAs: readonly string[];
  readonly role?: string;
  readonly email?: string;
}

/**
 * A schema failure for `profile.json`.
 */
export class ProfileError extends Error {
  /**
   * @param reason - The `blog: profile.json:` reason.
   */
  constructor(reason: string) {
    super(`blog: profile.json: ${reason}`);
    this.name = "ProfileError";
  }
}

const HTTPS = /^https:\/\//;
const EMAIL = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;

/**
 * Parses a profile document.
 *
 * @param value - An unknown JSON value.
 * @returns The profile.
 * @throws ProfileError when the document does not match the schema.
 */
export function parseProfile(value: unknown): Profile {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new ProfileError("expected an object");
  }
  const record = value as Record<string, unknown>;
  const name = record["name"];
  const bio = record["bio"] === undefined ? "" : record["bio"];
  const sameAs = record["sameAs"];
  const role = record["role"];
  const email = record["email"];
  if (typeof name !== "string" || name.length < 1 || name.length > 80) {
    throw new ProfileError("name must be 1 to 80 characters");
  }
  if (typeof bio !== "string" || bio.length > 280) {
    throw new ProfileError("bio must be at most 280 characters");
  }
  if (!Array.isArray(sameAs) || sameAs.length > 8) {
    throw new ProfileError("sameAs must be an array of at most 8 URLs");
  }
  const urls: string[] = [];
  for (const entry of sameAs) {
    if (typeof entry !== "string" || !HTTPS.test(entry)) {
      throw new ProfileError("sameAs entries must be absolute https URLs");
    }
    try {
      const url = new URL(entry);
      if (url.protocol !== "https:") {
        throw new ProfileError("sameAs entries must be absolute https URLs");
      }
    } catch (error) {
      if (error instanceof ProfileError) {
        throw error;
      }
      throw new ProfileError("sameAs entries must be absolute https URLs");
    }
    urls.push(entry);
  }
  if (role !== undefined && typeof role !== "string") {
    throw new ProfileError("role must be a string");
  }
  if (typeof role === "string" && role.length > 120) {
    throw new ProfileError("role must be at most 120 characters");
  }
  let parsedEmail: string | undefined;
  if (email !== undefined) {
    if (typeof email !== "string") {
      throw new ProfileError("email must be a string");
    }
    const normalized = email.trim().toLowerCase();
    if (normalized !== "") {
      if (normalized.length > 254 || !EMAIL.test(normalized)) {
        throw new ProfileError("email must be a valid address");
      }
      parsedEmail = normalized;
    }
  }
  const profile: Profile = { name, bio, sameAs: urls };
  if (typeof role === "string" && role !== "") {
    return {
      ...profile,
      role,
      ...(parsedEmail === undefined ? {} : { email: parsedEmail }),
    };
  }
  if (parsedEmail !== undefined) {
    return { ...profile, email: parsedEmail };
  }
  return profile;
}

/**
 * Schema.org Person node shared by both homepages.
 */
export interface PersonNode {
  readonly "@type": "Person";
  readonly "@id": "https://abindran.com/#person";
  readonly name: string;
  readonly url: "https://abindran.com/";
  readonly sameAs: readonly string[];
}

/**
 * Builds the Person node for a profile.
 *
 * @param profile - The parsed profile.
 * @returns The Person node.
 */
export function personNode(profile: Profile): PersonNode {
  return {
    "@type": "Person",
    "@id": "https://abindran.com/#person",
    name: profile.name,
    url: "https://abindran.com/",
    sameAs: [...profile.sameAs],
  };
}

function repoRoot(start: string): string {
  let dir = resolve(start);
  for (;;) {
    if (existsSync(join(dir, "pnpm-workspace.yaml"))) {
      return dir;
    }
    const parent = dirname(dir);
    if (parent === dir) {
      return resolve(start);
    }
    dir = parent;
  }
}

/**
 * Loads the profile from `BLOG_PROFILE` or the package `profile.json`.
 *
 * @param env - Environment used to resolve `BLOG_PROFILE`. Defaults to `process.env`.
 * @param from - Directory a relative `BLOG_PROFILE` is resolved from. Defaults to `process.cwd()`.
 * @returns The parsed profile.
 */
export function loadProfile(
  env: NodeJS.ProcessEnv = process.env,
  from: string = process.cwd(),
): Profile {
  const override = env["BLOG_PROFILE"];
  const path =
    override === undefined || override === ""
      ? join(repoRoot(from), "packages", "profile", "profile.json")
      : isAbsolute(override)
        ? override
        : resolve(from, override);
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(path, "utf8")) as unknown;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new ProfileError(reason);
  }
  return parseProfile(parsed);
}
