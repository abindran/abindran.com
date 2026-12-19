import { describe, expect, test } from "vitest";
import { readRepoFile } from "../helpers.ts";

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
  });

  test("[REQ-CMS-001] Vite keystatic trailing-slash plugin rewrites the path in local dev", () => {
    const config = readRepoFile("apps/blog/astro.config.mjs");
    expect(config).toContain('name: "keystatic-trailing-slash"');
    expect(config).toContain('path.startsWith("/api/keystatic")');
    expect(config).toContain('path.startsWith("/keystatic")');
    expect(config).toContain("req.url = `${path}/${query === undefined ?");
  });
});
