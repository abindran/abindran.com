import type { SSRManifest } from "astro";
import { App } from "astro/app";
import { handle } from "@astrojs/cloudflare/handler";

interface Env {
  ASSETS: { fetch: (input: Request | string) => Promise<Response> };
  [key: string]: unknown;
}

type WorkerRequest = Parameters<typeof handle>[2];
type WorkerContext = Parameters<typeof handle>[4];

function syncProcessEnv(env: Env): void {
  globalThis.process ??= { env: {} } as typeof process;
  globalThis.process.env ??= {};
  for (const [key, value] of Object.entries(env)) {
    if (typeof value === "string") {
      process.env[key] = value;
    }
  }
}

function keystaticTrailingSlashRedirect(
  request: WorkerRequest,
): Response | undefined {
  const url = new URL(request.url);
  const path = url.pathname;
  if (
    !(path.startsWith("/api/keystatic") || path.startsWith("/keystatic")) ||
    path === "/" ||
    path.endsWith("/")
  ) {
    return undefined;
  }
  url.pathname = `${path}/`;
  return Response.redirect(url.toString(), 308);
}

/**
 * Cloudflare Pages worker entry that syncs binding secrets into
 * `process.env` and redirects Keystatic paths to the trailing-slash form
 * before the Astro Cloudflare handler runs.
 *
 * @param manifest - Astro SSR manifest for this build.
 * @returns The Pages Function export map.
 */
export function createExports(manifest: SSRManifest) {
  const app = new App(manifest);
  return {
    default: {
      async fetch(request: WorkerRequest, env: Env, context: WorkerContext) {
        syncProcessEnv(env);
        const redirect = keystaticTrailingSlashRedirect(request);
        if (redirect !== undefined) {
          return redirect;
        }
        return handle(manifest, app, request, env, context);
      },
    },
  };
}
