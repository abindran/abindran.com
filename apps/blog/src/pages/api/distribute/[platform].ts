import type { APIRoute } from "astro";
import {
  handleDistribute,
  parseDistributeBody,
  secretsFromLocals,
} from "../../../lib/distribute.ts";

export const prerender = false;

/**
 * `POST /api/distribute/<platform>/`.
 */
export const POST: APIRoute = async (context) => {
  const platform = context.params["platform"] ?? "";
  const raw = await context.request.text();
  const body = parseDistributeBody(raw);
  if (body === null) {
    return new Response(JSON.stringify({ error: "invalid_body" }), {
      status: 400,
      headers: {
        "content-type": "application/json",
        "cache-control": "no-store",
      },
    });
  }
  return handleDistribute({
    platform,
    request: context.request,
    body,
    secrets: secretsFromLocals(context.locals),
    production: !(import.meta.env.DEV || process.env["CI"] === "true"),
  });
};
