import type { APIRoute } from "astro";
import { createMailer } from "../../../lib/mail.ts";
import { handleSubscribe } from "../../../lib/newsletter.ts";
import { runtimeDb, selectStore } from "../../../lib/runtime.ts";

export const prerender = false;

/**
 * `POST /api/newsletter/subscribe/`.
 */
export const POST: APIRoute = async (context) => {
  const db = runtimeDb(context.locals);
  const selected = selectStore(
    db,
    import.meta.env.DEV,
    process.env["CI"] === "true",
  );
  return handleSubscribe({
    request: context.request,
    store: selected.store,
    mailer: createMailer(process.env),
    closed: selected.closed,
  });
};
