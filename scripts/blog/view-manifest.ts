import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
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
 * Copies authored CMS structural CSS into `apps/blog/public/cms.css`.
 *
 * @param cwd - Directory used to find the repository root.
 */
export function syncCmsCss(cwd: string = process.cwd()): void {
  const root = repoRoot(cwd);
  const source = join(root, "apps/blog/src/styles/cms.css");
  if (!existsSync(source)) {
    return;
  }
  const target = join(root, "apps/blog/public/cms.css");
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(source, target);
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
  syncCmsCss(cwd);
  writeViewManifest(manifestContentRoot(env, cwd), outPath(argv, cwd));
  return 0;
}

const invoked = process.argv[1];
if (invoked !== undefined && import.meta.url === pathToFileURL(invoked).href) {
  process.exitCode = main();
}
