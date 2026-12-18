import {
  closedStore,
  d1Store,
  sharedMemoryStore,
  type D1Database,
  type Store,
} from "./store.ts";

/**
 * Reads the optional D1 binding from Astro locals.
 *
 * @param locals - `context.locals` from a route.
 * @returns The binding when the runtime provides one.
 */
export function runtimeDb(locals: unknown): D1Database | undefined {
  const runtime = (locals as { runtime?: { env?: { DB?: D1Database } } })
    .runtime;
  return runtime?.env?.DB;
}

/**
 * Chooses the store for this process.
 *
 * @param db - The `DB` binding, when the runtime provides one.
 * @param dev - Whether Astro is running in dev.
 * @param ci - Whether `process.env.CI` is true.
 * @returns The store and whether production is closed.
 */
export function selectStore(
  db: D1Database | undefined,
  dev: boolean,
  ci: boolean,
): { readonly store: Store; readonly closed: boolean } {
  if (db !== undefined) {
    return { store: d1Store(db), closed: false };
  }
  if (dev || ci) {
    return { store: sharedMemoryStore(), closed: false };
  }
  return { store: closedStore(), closed: true };
}
