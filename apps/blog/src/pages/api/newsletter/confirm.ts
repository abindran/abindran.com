import type { APIRoute } from "astro";
import { createMailer } from "../../../lib/mail.ts";
import { handleConfirm } from "../../../lib/newsletter.ts";
import { runtimeDb, selectStore } from "../../../lib/runtime.ts";

export const prerender = false;

/**
 * `GET /api/newsletter/confirm/`.
 */
export const GET: APIRoute = async (context) => {
  const db = runtimeDb(context.locals);
  const selected = selectStore(
    db,
    import.meta.env.DEV,
    process.env["CI"] === "true",
  );
  return handleConfirm({
    request: context.request,
    store: selected.store,
    mailer: createMailer(process.env),
    closed: selected.closed,
  });
};
