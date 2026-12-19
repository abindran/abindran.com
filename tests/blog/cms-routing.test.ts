import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { ROOT, readRepoFile } from "../helpers.ts";

describe("cms routing on Cloudflare Pages", () => {
  test("[REQ-CMS-001] worker entry redirects Keystatic paths without a trailing slash before the adapter handler", () => {
    const worker = readRepoFile("apps/blog/src/worker.ts");
    const config = readRepoFile("apps/blog/astro.config.mjs");
    expect(config).toContain('path: "src/worker.ts"');
    expect(worker).toContain("@astrojs/cloudflare/handler");
    expect(worker).toContain("keystaticTrailingSlashRedirect");
    expect(worker).toContain('path.startsWith("/api/keystatic")');
    expect(worker).toContain('path.startsWith("/keystatic")');
    expect(worker).toContain("url.pathname = `${path}/`");
    expect(worker).toContain("Response.redirect");
    expect(worker).toContain("Response.redirect(url.toString(), 308)");
    expect(worker).toContain("syncProcessEnv");
  });

  test("[REQ-CMS-001] middleware still rewrites Keystatic paths that reach Astro without a trailing slash", () => {
    const middleware = readRepoFile("apps/blog/src/middleware.ts");
    expect(middleware).toContain('path.startsWith("/api/keystatic")');
    expect(middleware).toContain('path.startsWith("/keystatic")');
    expect(middleware).toContain(
      "return context.rewrite(`${path}/${context.url.search}`)",
    );
    expect(middleware).toContain('href="/cms.css"');
    expect(middleware).toContain('src="/cms.js"');
  });

  test("[REQ-CMS-001] Vite keystatic trailing-slash plugin rewrites the path in local dev", () => {
    const config = readRepoFile("apps/blog/astro.config.mjs");
    expect(config).toContain('name: "keystatic-trailing-slash"');
    expect(config).toContain('path.startsWith("/api/keystatic")');
    expect(config).toContain('path.startsWith("/keystatic")');
    expect(config).toContain("req.url = `${path}/${query === undefined ?");
  });

  test("[REQ-CMS-001] Vite patches Astro isNode so Cloudflare Pages does not serialize SSR HTML as [object Object]", () => {
    const config = readRepoFile("apps/blog/astro.config.mjs");
    expect(config).toContain('name: "astro-cloudflare-isnode"');
    expect(config).toContain("/astro/dist/runtime/server/render/util.js");
    expect(config).toContain('navigator.userAgent === "Cloudflare-Workers"');
    expect(config).toContain(
      "astro-cloudflare-isnode: Astro isNode source changed; update the patch",
    );
  });

  test("[REQ-CMS-001] local Pages wrangler config disables nodejs process v2 under nodejs_compat", () => {
    const wrangler = readRepoFile("apps/blog/wrangler.toml");
    expect(wrangler).not.toContain("pages_build_output_dir");
    expect(wrangler).toContain("nodejs_compat");
    expect(wrangler).toContain("disable_nodejs_process_v2");
    expect(wrangler).toContain('binding = "DB"');
    expect(wrangler).toContain("database_id = ");
  });

  test.skipIf(!existsSync(join(ROOT, "apps/blog/dist/_worker.js/chunks")))(
    "[REQ-CMS-001] Cloudflare Pages worker build keeps the Cloudflare-Workers isNode guard",
    () => {
      const chunks = join(ROOT, "apps/blog/dist/_worker.js/chunks");
      let serverChunk = "";
      for (const name of readdirSync(chunks, { recursive: true })) {
        const path = String(name);
        if (!path.includes("astro/server_") || !path.endsWith(".mjs")) {
          continue;
        }
        serverChunk = readFileSync(join(chunks, path), "utf8");
        break;
      }
      expect(serverChunk).not.toBe("");
      expect(serverChunk).toContain(
        'navigator.userAgent === "Cloudflare-Workers"',
      );
      expect(serverChunk).toMatch(/const isNode = .+Cloudflare-Workers/);
    },
  );
});
