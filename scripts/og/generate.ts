import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import {
  contentPaths,
  contentRoot,
  loadEntries,
  repoRoot,
  type ContentEntry,
} from "../../apps/blog/src/lib/entries.ts";
import { ogFileName } from "../../apps/blog/src/lib/seo.ts";

/**
 * One image the generator writes.
 */
export interface OgPage {
  readonly path: string;
  readonly title: string;
  readonly badge: string;
}

interface TokenFile {
  readonly color?: { readonly background?: unknown; readonly text?: unknown };
  readonly fontFamily?: Readonly<Record<string, unknown>>;
}

/**
 * Paint taken from token leaves. Absent leaves stay unset.
 */
export interface TokenPaint {
  readonly background: string | null;
  readonly text: string | null;
  readonly fontFile: string | null;
}

/**
 * Reads color and font leaves from the token file.
 *
 * @param tokens - The parsed token document.
 * @returns Paint values, or nulls when the leaves are absent.
 */
export function tokenPaint(tokens: TokenFile): TokenPaint {
  const background = leaf(tokens.color?.background);
  const text = leaf(tokens.color?.text);
  let fontFile: string | null = null;
  for (const value of Object.values(tokens.fontFamily ?? {})) {
    if (
      typeof value === "string" &&
      !value.includes("://") &&
      /\.(?:otf|ttf|woff2?)$/.test(value)
    ) {
      fontFile = value;
    }
  }
  return {
    background: background !== "" ? background : null,
    text: text !== "" ? text : null,
    fontFile,
  };
}

function leaf(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/**
 * Truncates a title to 80 code points.
 *
 * @param value - The page title.
 * @returns The title, with `...` when it was truncated.
 */
export function truncateTitle(value: string): string {
  const points = [...value];
  if (points.length <= 80) {
    return value;
  }
  return `${points.slice(0, 80).join("")}...`;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Builds the SVG for one image. Color attributes are omitted while the
 * matching token leaf is absent.
 *
 * @param title - The page title.
 * @param badge - The second line.
 * @param width - The image width.
 * @param height - The image height.
 * @param paint - Token paint.
 * @returns The SVG document.
 */
export function ogSvg(
  title: string,
  badge: string,
  width: number,
  height: number,
  paint: TokenPaint,
): string {
  const attrs: string[] = [];
  if (paint.text !== null) {
    attrs.push(`fill="${escapeXml(paint.text)}"`);
  }
  if (paint.fontFile !== null) {
    attrs.push(`font-family="${escapeXml(paint.fontFile)}"`);
  }
  const extra = attrs.length === 0 ? "" : ` ${attrs.join(" ")}`;
  const backdrop =
    paint.background === null
      ? ""
      : `<rect width="100%" height="100%" fill="${escapeXml(paint.background)}" />`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${String(width)}" height="${String(height)}" viewBox="0 0 ${String(width)} ${String(height)}">`,
    backdrop,
    `<text x="64" y="${String(Math.round(height * 0.46))}"${extra}>${escapeXml(truncateTitle(title))}</text>`,
    `<text x="64" y="${String(Math.round(height * 0.62))}"${extra}>${escapeXml(badge)}</text>`,
    "</svg>",
  ].join("");
}

/**
 * Rasterizes an SVG to a PNG.
 *
 * @param svg - The SVG document.
 * @returns The PNG bytes.
 */
export function rasterize(svg: string): Uint8Array {
  const renderer = new Resvg(svg, {
    fitTo: { mode: "original" },
    font: { loadSystemFonts: false },
  });
  return renderer.render().asPng();
}

/**
 * Second line of an OG image.
 *
 * @param path - The page path.
 * @param host - The site host used when the page has no badge.
 * @returns The badge or the host.
 */
export function badgeFor(path: string, host: string): string {
  if (path.startsWith("/posts/")) {
    return "Post";
  }
  if (path.startsWith("/notes/")) {
    return "Note";
  }
  const series = /^\/series\/([^/]+)\/$/.exec(path);
  if (series !== null) {
    return "Series";
  }
  if (path.startsWith("/series/") && path.split("/").length > 4) {
    return "Chapter";
  }
  return host;
}

/**
 * Public HTML pages for one app.
 *
 * @param app - `main` or `blog`.
 * @param entries - Blog entries. Ignored for main.
 * @returns The pages to rasterize.
 */
export function ogPages(
  app: "main" | "blog",
  entries: readonly ContentEntry[],
): OgPage[] {
  if (app === "main") {
    return [{ path: "/", title: "abindran.com", badge: "abindran.com" }];
  }
  const byPath = new Map<string, ContentEntry>();
  for (const entry of entries) {
    if (entry.draft) {
      continue;
    }
    const path =
      entry.kind === "post"
        ? `/posts/${entry.slug}/`
        : entry.kind === "note"
          ? `/notes/${entry.slug}/`
          : entry.kind === "series"
            ? `/series/${entry.slug}/`
            : `/series/${entry.series ?? ""}/${entry.slug}/`;
    byPath.set(path, entry);
  }
  const staticPages: OgPage[] = [
    { path: "/", title: "blog.abindran.com", badge: "blog.abindran.com" },
    { path: "/series/", title: "Series", badge: "blog.abindran.com" },
    { path: "/tags/", title: "Tags", badge: "blog.abindran.com" },
    { path: "/search/", title: "Search", badge: "blog.abindran.com" },
    {
      path: "/newsletter/check-email/",
      title: "Check your email",
      badge: "blog.abindran.com",
    },
    {
      path: "/newsletter/confirmed/",
      title: "Subscription confirmed",
      badge: "blog.abindran.com",
    },
    {
      path: "/newsletter/confirm-failed/",
      title: "Confirmation failed",
      badge: "blog.abindran.com",
    },
    {
      path: "/newsletter/rejected/",
      title: "Subscription not accepted",
      badge: "blog.abindran.com",
    },
    {
      path: "/newsletter/try-later/",
      title: "Try again later",
      badge: "blog.abindran.com",
    },
  ];
  const dynamic = contentPaths(entries).map((path) => {
    const entry = byPath.get(path);
    if (entry !== undefined) {
      return {
        path,
        title: entry.title,
        badge: badgeFor(path, "blog.abindran.com"),
      };
    }
    const tag = /^\/tags\/([^/]+)\/$/.exec(path);
    return {
      path,
      title: tag === null ? path : `Tag: ${tag[1] ?? ""}`,
      badge: "blog.abindran.com",
    };
  });
  const seen = new Set<string>();
  const pages: OgPage[] = [];
  for (const page of [...staticPages, ...dynamic]) {
    if (seen.has(page.path)) {
      continue;
    }
    seen.add(page.path);
    pages.push(page);
  }
  return pages;
}

/**
 * Writes OG PNGs for one app and, for the blog, the CMS icon.
 *
 * @param app - `main` or `blog`.
 * @param cwd - Working directory used to resolve content and the repository.
 * @param env - Process environment.
 * @returns The PNG paths that were written.
 */
export function generateOg(
  app: "main" | "blog",
  cwd: string = process.cwd(),
  env: NodeJS.ProcessEnv = process.env,
): string[] {
  const root = repoRoot(cwd);
  const tokens = JSON.parse(
    readFileSync(join(root, "SDD", "design", "tokens", "tokens.json"), "utf8"),
  ) as TokenFile;
  const paint = tokenPaint(tokens);
  const entries = app === "blog" ? loadEntries(contentRoot(env, cwd)) : [];
  const directory = join(root, "apps", app, "public", "og");
  mkdirSync(directory, { recursive: true });
  const written: string[] = [];
  for (const page of ogPages(app, entries)) {
    const file = join(directory, ogFileName(page.path));
    writeFileSync(
      file,
      rasterize(ogSvg(page.title, page.badge, 1200, 630, paint)),
    );
    written.push(file);
  }
  if (app === "blog") {
    const icon = join(root, "apps", "blog", "public", "cms-icon.png");
    writeFileSync(icon, rasterize(ogSvg("Blog CMS", "Blog", 512, 512, paint)));
    written.push(icon);
  }
  return written;
}

function appFrom(cwd: string): "main" | "blog" {
  const name = basename(resolve(cwd));
  if (name === "main" || name === "blog") {
    return name;
  }
  throw new Error(`og: ${cwd}: unknown app`);
}

/**
 * CLI entry for `generate.ts`.
 *
 * @param cwd - Working directory. Defaults to `process.cwd()`.
 * @param env - Process environment.
 * @returns The process exit code.
 */
export function main(
  cwd: string = process.cwd(),
  env: NodeJS.ProcessEnv = process.env,
): number {
  generateOg(appFrom(cwd), cwd, env);
  return 0;
}

const invoked = process.argv[1];
if (invoked !== undefined && import.meta.url === pathToFileURL(invoked).href) {
  process.exitCode = main();
}
