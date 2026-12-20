import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

/**
 * Finds the repository root by walking up to `pnpm-workspace.yaml`.
 *
 * @param start - Directory to start from.
 * @returns The repository root.
 */
export function repoRoot(start: string = process.cwd()): string {
  let dir = resolve(start);
  for (;;) {
    if (existsSync(join(dir, "pnpm-workspace.yaml"))) {
      return dir;
    }
    const parent = dirname(dir);
    if (parent === dir) {
      return resolve(start);
    }
    dir = parent;
  }
}

/**
 * Resolves the content root the manifest reads.
 *
 * @param env - Environment that may set `BLOG_CONTENT_ROOT`.
 * @param cwd - Directory a relative override is resolved from.
 * @returns The content directory.
 */
export function manifestContentRoot(
  env: NodeJS.ProcessEnv = process.env,
  cwd: string = process.cwd(),
): string {
  const override = env["BLOG_CONTENT_ROOT"];
  if (override !== undefined && override !== "") {
    return isAbsolute(override) ? override : resolve(cwd, override);
  }
  return join(repoRoot(cwd), "apps", "blog", "src", "content");
}

function isDraft(source: string): boolean {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source);
  if (match === null) {
    return false;
  }
  return /^draft:\s*true\s*$/m.test(match[1] ?? "");
}

/**
 * Lists published post and note slugs.
 *
 * @param root - The content root.
 * @returns Sorted `posts/<slug>` and `notes/<slug>` values. Chapters are omitted.
 */
export function viewSlugs(root: string): string[] {
  const slugs: string[] = [];
  for (const collection of ["posts", "notes"] as const) {
    const directory = join(root, collection);
    if (!existsSync(directory)) {
      continue;
    }
    for (const name of readdirSync(directory)) {
      if (!name.endsWith(".mdx")) {
        continue;
      }
      const source = readFileSync(join(directory, name), "utf8");
      if (isDraft(source)) {
        continue;
      }
      slugs.push(`${collection}/${name.replace(/\.mdx$/, "")}`);
    }
  }
  return slugs.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

/**
 * Writes the view manifest JSON.
 *
 * @param root - The content root.
 * @param out - The JSON file to write.
 * @returns The slugs that were written.
 */
export function writeViewManifest(root: string, out: string): string[] {
  const slugs = viewSlugs(root);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify(slugs)}\n`);
  return slugs;
}

/**
 * Default manifest path under the repository.
 *
 * @param cwd - Directory used to find the repository root.
 * @returns `apps/blog/src/generated/view-slugs.json`.
 */
export function defaultManifestPath(cwd: string = process.cwd()): string {
  return join(
    repoRoot(cwd),
    "apps",
    "blog",
    "src",
    "generated",
    "view-slugs.json",
  );
}

function outPath(argv: readonly string[], cwd: string): string {
  const index = argv.indexOf("--out");
  const value = index === -1 ? undefined : argv[index + 1];
  if (value === undefined || value === "") {
    return defaultManifestPath(cwd);
  }
  return isAbsolute(value) ? value : resolve(cwd, value);
}

/**
 * Fingerprinted CMS companion asset paths and SRI digests.
 */
export interface CmsAssetManifest {
  readonly cssHref: string;
  readonly cssIntegrity: string;
  readonly jsHref: string;
  readonly jsIntegrity: string;
}

function sha384Integrity(bytes: Buffer): string {
  return `sha384-${createHash("sha384").update(bytes).digest("base64")}`;
}

function contentHash(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex").slice(0, 16);
}

function clearHashedCmsAssets(publicDir: string): void {
  if (!existsSync(publicDir)) {
    return;
  }
  for (const name of readdirSync(publicDir)) {
    if (/^cms\.[a-f0-9]+\.(css|js)$/.test(name)) {
      unlinkSync(join(publicDir, name));
    }
  }
  const plainCss = join(publicDir, "cms.css");
  if (existsSync(plainCss)) {
    unlinkSync(plainCss);
  }
}

/**
 * Writes fingerprinted CMS CSS/JS, their SRI digests, and the generated
 * manifest module imported by middleware.
 *
 * @param cwd - Directory used to find the repository root.
 * @returns The manifest, or `null` when a source file is missing.
 */
export function syncCmsAssets(
  cwd: string = process.cwd(),
): CmsAssetManifest | null {
  const root = repoRoot(cwd);
  const cssSource = join(root, "apps/blog/src/styles/cms.css");
  const jsSource = join(root, "apps/blog/public/cms.js");
  if (!existsSync(cssSource) || !existsSync(jsSource)) {
    return null;
  }
  const tokensSource = join(
    root,
    "packages/design-tokens/generated/tokens.css",
  );
  if (!existsSync(tokensSource)) {
    return null;
  }
  const publicDir = join(root, "apps/blog/public");
  mkdirSync(publicDir, { recursive: true });
  clearHashedCmsAssets(publicDir);
  const cssBytes = Buffer.concat([
    readFileSync(tokensSource),
    Buffer.from("\n"),
    readFileSync(cssSource),
  ]);
  const jsBytes = readFileSync(jsSource);
  const cssName = `cms.${contentHash(cssBytes)}.css`;
  const jsName = `cms.${contentHash(jsBytes)}.js`;
  writeFileSync(join(publicDir, cssName), cssBytes);
  writeFileSync(join(publicDir, jsName), jsBytes);
  const manifest: CmsAssetManifest = {
    cssHref: `/${cssName}`,
    cssIntegrity: sha384Integrity(cssBytes),
    jsHref: `/${jsName}`,
    jsIntegrity: sha384Integrity(jsBytes),
  };
  const generatedDir = join(root, "apps/blog/src/generated");
  mkdirSync(generatedDir, { recursive: true });
  writeFileSync(
    join(generatedDir, "cms-assets.ts"),
    `export const cmsAssets = ${JSON.stringify(manifest, null, 2)} as const;\n`,
  );
  return manifest;
}

/**
 * Syncs fingerprinted CMS companion assets for the blog build.
 *
 * @param cwd - Directory used to find the repository root.
 */
export function syncCmsCss(cwd: string = process.cwd()): void {
  syncCmsAssets(cwd);
}

/**
 * CLI entry for `view-manifest.ts`.
 *
 * @param argv - Arguments after the node binary.
 * @param env - Process environment.
 * @param cwd - Working directory.
 * @returns The process exit code.
 */
export function main(
  argv: readonly string[] = process.argv.slice(2),
  env: NodeJS.ProcessEnv = process.env,
  cwd: string = process.cwd(),
): number {
  syncCmsAssets(cwd);
  writeViewManifest(manifestContentRoot(env, cwd), outPath(argv, cwd));
  return 0;
}

const invoked = process.argv[1];
if (invoked !== undefined && import.meta.url === pathToFileURL(invoked).href) {
  process.exitCode = main();
}
