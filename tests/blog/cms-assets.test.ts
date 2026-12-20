import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  syncCmsAssets,
  syncCmsCss,
  type CmsAssetManifest,
} from "../../scripts/blog/view-manifest.ts";
import { ROOT, readRepoFile } from "../helpers.ts";

function integrityFor(path: string): string {
  const bytes = readFileSync(path);
  return `sha384-${createHash("sha384").update(bytes).digest("base64")}`;
}

describe("cms companion assets", () => {
  test("[REQ-CMS-001] sync writes fingerprinted CMS assets with matching sha384 SRI", () => {
    const manifest = syncCmsAssets(ROOT);
    expect(manifest).not.toBeNull();
    const assets = manifest as CmsAssetManifest;
    expect(assets.cssHref).toMatch(/^\/cms\.[a-f0-9]{16}\.css$/);
    expect(assets.jsHref).toMatch(/^\/cms\.[a-f0-9]{16}\.js$/);
    expect(assets.cssIntegrity).toMatch(/^sha384-[A-Za-z0-9+/=]+$/);
    expect(assets.jsIntegrity).toMatch(/^sha384-[A-Za-z0-9+/=]+$/);
    const cssPath = join(ROOT, "apps/blog/public", assets.cssHref.slice(1));
    const jsPath = join(ROOT, "apps/blog/public", assets.jsHref.slice(1));
    expect(existsSync(cssPath)).toBe(true);
    expect(existsSync(jsPath)).toBe(true);
    expect(assets.cssIntegrity).toBe(integrityFor(cssPath));
    expect(assets.jsIntegrity).toBe(integrityFor(jsPath));
    expect(readFileSync(cssPath, "utf8")).toBe(
      `${readRepoFile("packages/design-tokens/generated/tokens.css")}\n${readRepoFile("apps/blog/src/styles/cms.css")}`,
    );
    expect(readFileSync(jsPath, "utf8")).toBe(
      readRepoFile("apps/blog/public/cms.js"),
    );
    const generated = readFileSync(
      join(ROOT, "apps/blog/src/generated/cms-assets.ts"),
      "utf8",
    );
    expect(generated).toContain(assets.cssHref);
    expect(generated).toContain(assets.cssIntegrity);
    expect(generated).toContain(assets.jsHref);
    expect(generated).toContain(assets.jsIntegrity);
    const hashed = readdirSync(join(ROOT, "apps/blog/public"))
      .filter((name) => /^cms\.[a-f0-9]+\.(css|js)$/.test(name))
      .sort();
    expect(hashed).toEqual(
      [assets.cssHref.slice(1), assets.jsHref.slice(1)].sort(),
    );
    expect(existsSync(join(ROOT, "apps/blog/public/cms.css"))).toBe(false);
  });

  test("[REQ-CMS-001] syncCmsAssets returns null when CMS sources are missing", () => {
    const dir = mkdtempSync(join(tmpdir(), "cms-assets-"));
    expect(syncCmsAssets(dir)).toBeNull();
  });

  test("[REQ-CMS-001] syncCmsAssets returns null when generated tokens are missing", () => {
    const dir = mkdtempSync(join(tmpdir(), "cms-assets-"));
    mkdirSync(join(dir, "apps/blog/src/styles"), { recursive: true });
    mkdirSync(join(dir, "apps/blog/public"), { recursive: true });
    writeFileSync(join(dir, "apps/blog/src/styles/cms.css"), "body{}\n");
    writeFileSync(join(dir, "apps/blog/public/cms.js"), "void 0;\n");
    expect(syncCmsAssets(dir)).toBeNull();
  });

  test("[REQ-CMS-001] syncCmsAssets replaces hashed files and deletes plain cms.css", () => {
    const dir = mkdtempSync(join(tmpdir(), "cms-assets-"));
    mkdirSync(join(dir, "apps/blog/src/styles"), { recursive: true });
    mkdirSync(join(dir, "apps/blog/public"), { recursive: true });
    mkdirSync(join(dir, "packages/design-tokens/generated"), {
      recursive: true,
    });
    writeFileSync(
      join(dir, "packages/design-tokens/generated/tokens.css"),
      ":root{}\n",
    );
    writeFileSync(join(dir, "apps/blog/src/styles/cms.css"), "body{}\n");
    writeFileSync(join(dir, "apps/blog/public/cms.js"), "void 0;\n");
    writeFileSync(join(dir, "apps/blog/public/cms.css"), "stale\n");
    writeFileSync(
      join(dir, "apps/blog/public/cms.deadbeefdeadbeef.css"),
      "old\n",
    );
    writeFileSync(
      join(dir, "apps/blog/public/cms.deadbeefdeadbeef.js"),
      "old\n",
    );
    syncCmsCss(dir);
    const manifest = syncCmsAssets(dir);
    expect(manifest).not.toBeNull();
    if (manifest === null) {
      return;
    }
    expect(existsSync(join(dir, "apps/blog/public/cms.css"))).toBe(false);
    expect(
      existsSync(join(dir, "apps/blog/public/cms.deadbeefdeadbeef.css")),
    ).toBe(false);
    expect(
      existsSync(join(dir, "apps/blog/public/cms.deadbeefdeadbeef.js")),
    ).toBe(false);
    expect(
      existsSync(join(dir, "apps/blog/public", manifest.cssHref.slice(1))),
    ).toBe(true);
    expect(existsSync(join(dir, "apps/blog/src/generated/cms-assets.ts"))).toBe(
      true,
    );
  });

  test("[REQ-CMS-001] middleware injects fingerprinted SRI tags inside head after doctype", async () => {
    syncCmsAssets(ROOT);
    const { cmsShellTags, injectCmsShell } =
      await import("../../apps/blog/src/lib/cms-shell.ts");
    const { cmsAssets } =
      await import("../../apps/blog/src/generated/cms-assets.ts");
    const tags = cmsShellTags();
    expect(tags.head).toContain(
      `href="${cmsAssets.cssHref}" integrity="${cmsAssets.cssIntegrity}" crossorigin="anonymous"`,
    );
    expect(tags.body).toContain(
      `src="${cmsAssets.jsHref}" integrity="${cmsAssets.jsIntegrity}" crossorigin="anonymous" defer`,
    );
    const withHead = injectCmsShell(
      "<!DOCTYPE html><html><head><title>x</title></head><body></body></html>",
      tags,
    );
    expect(withHead.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(withHead.indexOf("<!DOCTYPE html>")).toBe(0);
    expect(withHead).toMatch(/<head>[\s\S]*rel="stylesheet"[\s\S]*<\/head>/i);
    expect(withHead.indexOf('rel="stylesheet"')).toBeGreaterThan(
      withHead.indexOf("<head>"),
    );
    expect(withHead.indexOf('rel="stylesheet"')).toBeLessThan(
      withHead.indexOf("</head>"),
    );
    const noHead = injectCmsShell(
      "<!DOCTYPE html><html><body>ok</body></html>",
      tags,
    );
    expect(noHead.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(noHead).toMatch(/<head>[\s\S]*rel="stylesheet"[\s\S]*<\/head>/i);
    expect(noHead).not.toMatch(/^[^<]*<link/);
    const openHead = injectCmsShell(
      "<html><head></head><body></body></html>",
      tags,
    );
    expect(openHead).toContain("</head>");
    expect(openHead.indexOf('rel="stylesheet"')).toBeGreaterThan(
      openHead.indexOf("<head"),
    );
    const doctypeOnly = injectCmsShell("<!DOCTYPE html><p>x</p>", tags);
    expect(doctypeOnly.startsWith("<!DOCTYPE html><head>")).toBe(true);
    expect(doctypeOnly).toContain(tags.body);
    const bare = injectCmsShell("<p>x</p>", tags);
    expect(bare.startsWith("<!DOCTYPE html><head>")).toBe(true);
    expect(bare.endsWith(tags.body)).toBe(true);
    const middleware = readRepoFile("apps/blog/src/middleware.ts");
    expect(middleware).toContain("injectCmsShell");
    expect(middleware).toContain("cmsShellTags");
    expect(middleware).toContain('cache-control", "no-store"');
    expect(middleware).not.toContain('href="/cms.css"');
    expect(middleware).not.toContain('src="/cms.js"');
    const headers = readRepoFile("apps/blog/public/_headers");
    expect(headers).toContain("/cms.*.css");
    expect(headers).toContain("/cms.*.js");
    expect(headers).toContain("Access-Control-Allow-Origin: *");
    expect(headers).toContain(
      "Cache-Control: public, max-age=31536000, immutable",
    );
    const config = readRepoFile("apps/blog/astro.config.mjs");
    expect(config).toContain('name: "cms-asset-cors"');
    expect(config).toContain("Access-Control-Allow-Origin");
  });
});
