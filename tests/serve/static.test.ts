import { mkdirSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { createServer as createNetServer } from "node:net";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, test } from "vitest";
import {
  contentType,
  createStaticServer,
  main,
  parseArgs,
  resolveRequest,
} from "../../scripts/serve/static.ts";
import { captureOutput, useTempDirs } from "../helpers.ts";

interface Reply {
  readonly status: number;
  readonly headers: Record<string, string | string[] | undefined>;
  readonly body: string;
}

const tempDir = useTempDirs();
const servers: Server[] = [];

afterEach(async () => {
  await Promise.all(
    servers.splice(0).map(
      (server) =>
        new Promise<void>((done) => {
          server.close(() => {
            done();
          });
        }),
    ),
  );
});

function site(withNotFoundPage = true): string {
  const root = tempDir();
  const files: Record<string, string> = {
    "index.html": "<p>home</p>",
    "x/index.html": "<p>x</p>",
    "x/y/index.html": "<p>y</p>",
    plain: "plain file",
    "sitemap.xml": "<urlset/>",
    "robots.txt": "User-agent: *",
    "style.css": "a{}",
    "app.js": "export {};",
    "data.json": "{}",
    "icon.svg": "<svg/>",
    "image.png": "png",
    "favicon.ico": "ico",
    "site.webmanifest": "{}",
    "archive.bin": "bin",
    "x.html": "<p>wrong</p>",
    "_worker.js/index.js": "secret",
  };
  if (withNotFoundPage) {
    files["404.html"] = "<p>missing</p>";
  }
  for (const [path, body] of Object.entries(files)) {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), body);
  }
  return root;
}

async function listen(root: string): Promise<number> {
  const server = createStaticServer(root);
  servers.push(server);
  await new Promise<void>((done) => {
    server.listen(0, "127.0.0.1", done);
  });
  return (server.address() as AddressInfo).port;
}

async function send(
  port: number,
  path: string,
  method = "GET",
): Promise<Reply> {
  return new Promise((done, fail) => {
    const req = request(
      { host: "127.0.0.1", port, path, method },
      (response) => {
        let body = "";
        response.setEncoding("utf8");
        response.on("data", (chunk: string) => {
          body += chunk;
        });
        response.on("end", () => {
          done({
            status: response.statusCode ?? 0,
            headers: response.headers,
            body,
          });
        });
      },
    );
    req.on("error", fail);
    req.end();
  });
}

async function freePort(): Promise<number> {
  const probe = createNetServer();
  await new Promise<void>((done) => {
    probe.listen(0, "127.0.0.1", done);
  });
  const { port } = probe.address() as AddressInfo;
  await new Promise<void>((done) => {
    probe.close(() => {
      done();
    });
  });
  return port;
}

describe("serve:static", () => {
  test("[REQ-HAR-006] /x/ serves x/index.html and / serves index.html", () => {
    const root = resolve(site());
    expect(resolveRequest(root, "/")).toEqual({
      kind: "file",
      status: 200,
      file: join(root, "index.html"),
    });
    expect(resolveRequest(root, "/x/y/?q=1#f")).toEqual({
      kind: "file",
      status: 200,
      file: join(root, "x/y/index.html"),
    });
    expect(resolveRequest(root, "/plain")).toEqual({
      kind: "file",
      status: 200,
      file: join(root, "plain"),
    });
    expect(resolveRequest(root, "/x/index.html")).toEqual({
      kind: "file",
      status: 200,
      file: join(root, "x/index.html"),
    });
  });

  test("[REQ-HAR-006] /x answers 308 to /x/ with the query kept, and never falls back to x.html", () => {
    const root = resolve(site());
    expect(resolveRequest(root, "/x")).toEqual({
      kind: "redirect",
      status: 308,
      location: "/x/",
    });
    expect(resolveRequest(root, "/x?a=1&b=2#frag")).toEqual({
      kind: "redirect",
      status: 308,
      location: "/x/?a=1&b=2",
    });
    expect(resolveRequest(root, "/x#frag")).toEqual({
      kind: "redirect",
      status: 308,
      location: "/x/",
    });
    expect(resolveRequest(root, "/x.html")).toMatchObject({ kind: "file" });
    expect(resolveRequest(root, "/plain/")).toMatchObject({ status: 404 });
  });

  test("[REQ-HAR-006] an unknown path is 404 with the 404.html body when present", () => {
    const root = resolve(site());
    expect(resolveRequest(root, "/nope/")).toEqual({
      kind: "not-found",
      status: 404,
      file: join(root, "404.html"),
    });
    expect(resolveRequest(root, "/nope")).toMatchObject({ status: 404 });
    const bare = resolve(site(false));
    expect(resolveRequest(bare, "/nope/")).toEqual({
      kind: "not-found",
      status: 404,
      file: null,
    });
  });

  test("[REQ-HAR-006] a path outside --root is 403, _worker.js is never served, and a bad path is 400", () => {
    const root = resolve(site());
    expect(resolveRequest(root, "/../package.json")).toEqual({
      kind: "forbidden",
      status: 403,
    });
    expect(resolveRequest(root, "/%2e%2e/%2e%2e/etc/passwd")).toEqual({
      kind: "forbidden",
      status: 403,
    });
    expect(resolveRequest(root, "/_worker.js/index.js")).toMatchObject({
      status: 404,
    });
    expect(resolveRequest(root, "/_worker.js/")).toMatchObject({ status: 404 });
    expect(resolveRequest(root, "/%E0%A4%A")).toEqual({
      kind: "bad-request",
      status: 400,
    });
    expect(resolveRequest(root, "relative")).toEqual({
      kind: "bad-request",
      status: 400,
    });
    expect(resolveRequest(root, "/a%00b")).toEqual({
      kind: "bad-request",
      status: 400,
    });
  });

  test("[REQ-HAR-006] content types follow the file extension", () => {
    expect(contentType("a.html")).toBe("text/html; charset=utf-8");
    expect(contentType("a.HTML")).toBe("text/html; charset=utf-8");
    expect(contentType("sitemap.xml")).toBe("application/xml; charset=utf-8");
    expect(contentType("rss.xml")).toBe("application/rss+xml; charset=utf-8");
    expect(contentType("robots.txt")).toBe("text/plain; charset=utf-8");
    expect(contentType("a.css")).toBe("text/css; charset=utf-8");
    expect(contentType("a.js")).toBe("text/javascript; charset=utf-8");
    expect(contentType("a.json")).toBe("application/json; charset=utf-8");
    expect(contentType("a.svg")).toBe("image/svg+xml");
    expect(contentType("a.png")).toBe("image/png");
    expect(contentType("a.ico")).toBe("image/x-icon");
    expect(contentType("a.webmanifest")).toBe("application/manifest+json");
    expect(contentType("a.bin")).toBe("application/octet-stream");
    expect(contentType("plain")).toBe("application/octet-stream");
  });

  test("[REQ-HAR-006] the HTTP server answers GET and HEAD with status, type, and body, and rejects other methods", async () => {
    const port = await listen(site());
    const home = await send(port, "/");
    expect(home.status).toBe(200);
    expect(home.headers["content-type"]).toBe("text/html; charset=utf-8");
    expect(home.body).toBe("<p>home</p>");
    const head = await send(port, "/robots.txt", "HEAD");
    expect(head.status).toBe(200);
    expect(head.headers["content-type"]).toBe("text/plain; charset=utf-8");
    expect(head.headers["content-length"]).toBe("13");
    expect(head.body).toBe("");
    expect((await send(port, "/sitemap.xml")).headers["content-type"]).toBe(
      "application/xml; charset=utf-8",
    );
    const redirect = await send(port, "/x?q=1");
    expect(redirect.status).toBe(308);
    expect(redirect.headers["location"]).toBe("/x/?q=1");
    const missing = await send(port, "/nope/");
    expect(missing.status).toBe(404);
    expect(missing.body).toBe("<p>missing</p>");
    expect((await send(port, "/../package.json")).status).toBe(403);
    expect((await send(port, "/%E0%A4%A")).status).toBe(400);
    const post = await send(port, "/", "POST");
    expect(post.status).toBe(405);
    expect(post.headers["allow"]).toBe("GET, HEAD");
  });

  test("[REQ-HAR-006] a 404 with no 404.html answers a plain text body", async () => {
    const port = await listen(site(false));
    const missing = await send(port, "/nope/");
    expect(missing.status).toBe(404);
    expect(missing.headers["content-type"]).toBe("text/plain; charset=utf-8");
    expect(missing.body).toBe("Not found\n");
  });

  test("[REQ-HAR-006] arguments need --root and a valid --port, and --host defaults to 127.0.0.1", () => {
    expect(parseArgs(["--root", "dist", "--port", "4810"])).toEqual({
      root: "dist",
      port: 4810,
      host: "127.0.0.1",
    });
    expect(
      parseArgs(["--root", "dist", "--port", "1", "--host", "0.0.0.0"]),
    ).toEqual({ root: "dist", port: 1, host: "0.0.0.0" });
    expect(parseArgs(["--port", "4810"])).toEqual({
      error: "--root is required",
    });
    for (const port of ["0", "65536", "x", "1.5"]) {
      expect(parseArgs(["--root", "dist", "--port", port])).toEqual({
        error: "--port must be a port number",
      });
    }
    expect(parseArgs(["--root"])).toEqual({
      error: "unknown or incomplete argument --root",
    });
    expect(parseArgs(["--bogus", "x"])).toEqual({
      error: "unknown or incomplete argument --bogus",
    });
  });

  test("[REQ-HAR-006] a missing --root exits non-zero with run pnpm build first", () => {
    const missing = join(tempDir(), "dist");
    const cli = captureOutput(() =>
      main(["--root", missing, "--port", "4899"]),
    );
    expect(cli.result).toBe(1);
    expect(cli.stderr).toBe(`serve:static: ${missing}: run pnpm build first\n`);
    const bad = captureOutput(() => main(["--port"]));
    expect(bad.result).toBe(1);
    expect(bad.stderr).toBe(
      "serve:static: unknown or incomplete argument --port\n",
    );
  });

  test("[REQ-HAR-006] the command line starts a listening server for an existing --root", async () => {
    const root = site();
    const port = await freePort();
    let stdout = "";
    const write = process.stdout.write.bind(process.stdout);
    process.stdout.write = ((chunk: string | Uint8Array) => {
      stdout += String(chunk);
      return true;
    }) as typeof process.stdout.write;
    try {
      const server = main(["--root", root, "--port", String(port)]);
      expect(typeof server).not.toBe("number");
      if (typeof server !== "number") {
        servers.push(server);
        await new Promise<void>((done) => {
          server.on("listening", () => {
            setImmediate(done);
          });
        });
      }
      expect((await send(port, "/")).body).toBe("<p>home</p>");
    } finally {
      process.stdout.write = write;
    }
    expect(stdout).toBe(
      `serve:static: ${root} on http://127.0.0.1:${String(port)}/\n`,
    );
  });
});
