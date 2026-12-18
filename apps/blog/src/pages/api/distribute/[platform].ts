import type { APIRoute } from "astro";
import {
  handleDistribute,
  parseDistributeBody,
  type DistributeSecrets,
} from "../../../lib/distribute.ts";

export const prerender = false;

function secretsFromEnv(): DistributeSecrets {
  const out: {
    -readonly [K in keyof DistributeSecrets]?: string;
  } = {};
  const env = process.env;
  if (env["DEVTO_API_KEY"]) out.DEVTO_API_KEY = env["DEVTO_API_KEY"];
  if (env["HASHNODE_TOKEN"]) out.HASHNODE_TOKEN = env["HASHNODE_TOKEN"];
  if (env["HASHNODE_PUBLICATION_ID"]) {
    out.HASHNODE_PUBLICATION_ID = env["HASHNODE_PUBLICATION_ID"];
  }
  if (env["X_ACCESS_TOKEN"]) out.X_ACCESS_TOKEN = env["X_ACCESS_TOKEN"];
  if (env["BLUESKY_IDENTIFIER"]) {
    out.BLUESKY_IDENTIFIER = env["BLUESKY_IDENTIFIER"];
  }
  if (env["BLUESKY_APP_PASSWORD"]) {
    out.BLUESKY_APP_PASSWORD = env["BLUESKY_APP_PASSWORD"];
  }
  return out;
}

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
    secrets: secretsFromEnv(),
    production: !(import.meta.env.DEV || process.env["CI"] === "true"),
  });
};
