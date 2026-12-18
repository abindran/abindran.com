import type { APIRoute } from "astro";
import manifest from "../../../../generated/view-slugs.json";
import { runtimeDb, selectStore } from "../../../../lib/runtime.ts";
import { handleViewGet } from "../../../../lib/views.ts";

export const prerender = false;

/**
 * `GET /api/views/<collection>/<slug>/`.
 */
export const GET: APIRoute = async (context) => {
  const db = runtimeDb(context.locals);
  const selected = selectStore(
    db,
    import.meta.env.DEV,
    process.env["CI"] === "true",
  );
  const collection = context.params["collection"] ?? "";
  const slug = context.params["slug"] ?? "";
  return handleViewGet(
    {
      request: context.request,
      store: selected.store,
      manifest,
      closed: selected.closed,
    },
    collection,
    slug,
  );
};
