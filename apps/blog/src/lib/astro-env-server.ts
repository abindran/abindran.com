/**
 * Server secret lookup used when the Keystatic API imports `astro:env/server`.
 *
 * @param key - The environment variable name.
 * @returns The value, or `undefined` when it is unset.
 */
export function getSecret(key: string): string | undefined {
  const value = process.env[key];
  return value === undefined || value === "" ? undefined : value;
}
