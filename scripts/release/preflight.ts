import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

/**
 * Secrets and repository variables the release needs before it may tag.
 */
export const REQUIRED_ENV = [
  "CLOUDFLARE_API_TOKEN",
  "CLOUDFLARE_ACCOUNT_ID",
  "CF_PAGES_PROJECT_MAIN",
  "CF_PAGES_PROJECT_BLOG",
] as const;

/**
 * Failure line printed when a deploy secret or variable is missing.
 */
export const NOT_CONNECTED =
  "release:preflight: deploy secrets not connected; no tag created";

/**
 * Lists the required names that are unset or empty.
 *
 * @param env - The process environment.
 * @returns The missing names, in {@link REQUIRED_ENV} order.
 */
export function missingEnv(
  env: Readonly<Record<string, string | undefined>>,
): string[] {
  return REQUIRED_ENV.filter((name) => (env[name] ?? "").trim() === "");
}

/**
 * Runs the release preflight.
 *
 * @param env - The process environment.
 * @returns The process exit code.
 */
export function main(
  env: Readonly<Record<string, string | undefined>>,
): number {
  if (missingEnv(env).length > 0) {
    process.stderr.write(`${NOT_CONNECTED}\n`);
    return 1;
  }
  return 0;
}

if (import.meta.url === pathToFileURL(resolve(process.argv[1] ?? "")).href) {
  process.exitCode = main(process.env);
}
