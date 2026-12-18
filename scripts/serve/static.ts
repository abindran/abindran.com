import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { basename, extname, join, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

/**
 * Content type for each served file extension.
 */
export const CONTENT_TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json",
};

/**
 * Returns the content type for a file path.
 *
 * @param file - A file path.
 * @returns The content type, or `application/octet-stream` for an unknown extension.
 */
export function contentType(file: string): string {
  if (basename(file) === "rss.xml") {
    return "application/rss+xml; charset=utf-8";
  }
  return (
    CONTENT_TYPES[extname(file).toLowerCase()] ?? "application/octet-stream"
  );
}

/**
 * How the server answers one request path.
 */
export type Resolution =
  | { readonly kind: "file"; readonly status: 200; readonly file: string }
  | {
      readonly kind: "redirect";
      readonly status: 308;
      readonly location: string;
    }
  | {
      readonly kind: "not-found";
      readonly status: 404;
      readonly file: string | null;
    }
  | { readonly kind: "forbidden"; readonly status: 403 }
  | { readonly kind: "bad-request"; readonly status: 400 };

function isFile(path: string): boolean {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

function notFound(root: string): Resolution {
  const page = join(root, "404.html");
  return { kind: "not-found", status: 404, file: isFile(page) ? page : null };
}

/**
 * Resolves a raw request target to a file, a redirect, or an error, following
 * the URL rule.
 *
 * @param root - The absolute directory being served.
 * @param target - The raw request target, such as `/a/?q=1`.
 * @returns The resolution.
 */
export function resolveRequest(root: string, target: string): Resolution {
  const queryStart = target.search(/[?#]/);
  const rawPath = queryStart === -1 ? target : target.slice(0, queryStart);
  const query =
    queryStart !== -1 && target[queryStart] === "?"
      ? (target.slice(queryStart).split("#")[0] ?? "")
      : "";
  let pathname: string;
  try {
    pathname = decodeURIComponent(rawPath);
  } catch {
    return { kind: "bad-request", status: 400 };
  }
  if (!pathname.startsWith("/") || pathname.includes("\0")) {
    return { kind: "bad-request", status: 400 };
  }
  const absolute = resolve(root, `.${pathname}`);
  if (absolute !== root && !absolute.startsWith(`${root}${sep}`)) {
    return { kind: "forbidden", status: 403 };
  }
  const relativeSegments = absolute
    .slice(root.length)
    .split(sep)
    .filter(Boolean);
  if (relativeSegments[0] === "_worker.js") {
    return notFound(root);
  }
  if (pathname.endsWith("/")) {
    const index = join(absolute, "index.html");
    return isFile(index)
      ? { kind: "file", status: 200, file: index }
      : notFound(root);
  }
  if (isFile(absolute)) {
    return { kind: "file", status: 200, file: absolute };
  }
  if (isFile(join(absolute, "index.html"))) {
    return { kind: "redirect", status: 308, location: `${rawPath}/${query}` };
  }
  return notFound(root);
}

/**
 * Handles one HTTP request for a served directory.
 *
 * @param root - The absolute directory being served.
 * @param request - The incoming request.
 * @param response - The response to write.
 */
export function handleRequest(
  root: string,
  request: IncomingMessage,
  response: ServerResponse,
): void {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  const resolution = resolveRequest(root, request.url ?? "/");
  const head = request.method === "HEAD";
  if (resolution.kind === "redirect") {
    response.writeHead(308, { Location: resolution.location }).end();
    return;
  }
  if (resolution.kind === "forbidden" || resolution.kind === "bad-request") {
    response.writeHead(resolution.status).end();
    return;
  }
  const file = resolution.file;
  const body = file === null ? Buffer.from("Not found\n") : readFileSync(file);
  response.writeHead(resolution.status, {
    "Content-Type":
      file === null ? "text/plain; charset=utf-8" : contentType(file),
    "Content-Length": String(body.length),
  });
  response.end(head ? undefined : body);
}

/**
 * Creates an HTTP server for a built site directory.
 *
 * @param root - The directory to serve.
 * @returns A server that is not yet listening.
 */
export function createStaticServer(root: string): Server {
  const absolute = resolve(root);
  return createServer((request, response) => {
    handleRequest(absolute, request, response);
  });
}

/**
 * Command line options of the static server.
 */
export interface ServeOptions {
  readonly root: string;
  readonly port: number;
  readonly host: string;
}

/**
 * Parses command line arguments.
 *
 * @param argv - Arguments after the script path.
 * @returns The options, or an error message.
 */
export function parseArgs(
  argv: readonly string[],
): ServeOptions | { readonly error: string } {
  const values = new Map<string, string>();
  for (let index = 0; index < argv.length; index += 2) {
    const flag = argv[index] ?? "";
    const value = argv[index + 1];
    if (!["--root", "--port", "--host"].includes(flag) || value === undefined) {
      return { error: `unknown or incomplete argument ${flag}` };
    }
    values.set(flag, value);
  }
  const root = values.get("--root");
  const port = Number(values.get("--port"));
  if (root === undefined) {
    return { error: "--root is required" };
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    return { error: "--port must be a port number" };
  }
  return { root, port, host: values.get("--host") ?? "127.0.0.1" };
}

/**
 * Runs the static server command line.
 *
 * @param argv - Arguments after the script path.
 * @returns The server when it starts, or the exit code when it does not.
 */
export function main(argv: readonly string[]): Server | number {
  const options = parseArgs(argv);
  if ("error" in options) {
    process.stderr.write(`serve:static: ${options.error}\n`);
    return 1;
  }
  if (!existsSync(options.root)) {
    process.stderr.write(
      `serve:static: ${options.root}: run pnpm build first\n`,
    );
    return 1;
  }
  const server = createStaticServer(options.root);
  server.listen(options.port, options.host, () => {
    process.stdout.write(
      `serve:static: ${options.root} on http://${options.host}:${String(options.port)}/\n`,
    );
  });
  return server;
}

if (import.meta.url === pathToFileURL(resolve(process.argv[1] ?? "")).href) {
  const result = main(process.argv.slice(2));
  if (typeof result === "number") {
    process.exitCode = result;
  }
}
