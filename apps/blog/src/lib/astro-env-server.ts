/**
 * Server secret lookup used when the Keystatic API imports `astro:env/server`.
 *
 * @param key - The environment variable name.
 * @returns The value, or `undefined` when it is unset.
 */
export function getSecret(key: string): string | undefined {
  const fromProcess = process.env[key];
  if (fromProcess !== undefined && fromProcess !== "") {
    return fromProcess;
  }
  const fromGlobal = (globalThis as { __env__?: Record<string, unknown> })
    .__env__?.[key];
  return typeof fromGlobal === "string" && fromGlobal !== ""
    ? fromGlobal
    : undefined;
}
