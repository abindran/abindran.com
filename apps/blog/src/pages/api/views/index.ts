import type { APIRoute } from "astro";
import manifest from "../../../generated/view-slugs.json";
import { runtimeDb, selectStore } from "../../../lib/runtime.ts";
import { handleViewPost } from "../../../lib/views.ts";

export const prerender = false;

/**
 * `POST /api/views/`.
 */
export const POST: APIRoute = async (context) => {
  const db = runtimeDb(context.locals);
  const selected = selectStore(
    db,
    import.meta.env.DEV,
    process.env["CI"] === "true",
  );
  return handleViewPost({
    request: context.request,
    store: selected.store,
    manifest,
    closed: selected.closed,
  });
};
