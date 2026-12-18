import { expect, test } from "@playwright/test";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const dist = join(root, "tests/fixtures/blog-phase-b-dist");

async function ensureBuild(): Promise<void> {
  if (existsSync(join(dist, "posts/sandbox-post/index.html"))) {
    return;
  }
  await new Promise<void>((resolve, reject) => {
    const child = spawn(
      "pnpm",
      ["--filter", "@abindran/blog", "build:phase-b"],
      { cwd: root, stdio: "inherit", shell: true },
    );
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`build:phase-b exited ${String(code)}`));
    });
  });
}

function contentType(path: string): string {
  if (path.endsWith(".html")) return "text/html; charset=utf-8";
  if (path.endsWith(".js")) return "text/javascript; charset=utf-8";
  if (path.endsWith(".css")) return "text/css; charset=utf-8";
  if (path.endsWith(".svg")) return "image/svg+xml";
  if (path.endsWith(".png")) return "image/png";
  return "application/octet-stream";
}

async function serve(port: number): Promise<() => Promise<void>> {
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", `http://127.0.0.1:${String(port)}`);
    let path = url.pathname;
    if (path.endsWith("/")) path = `${path}index.html`;
    const file = join(dist, path.replace(/^\//, ""));
    if (!existsSync(file)) {
      res.writeHead(404);
      res.end("missing");
      return;
    }
    res.writeHead(200, {
      "content-type": contentType(file),
      connection: "close",
    });
    res.end(readFileSync(file));
  });
  await new Promise<void>((resolve) => {
    server.listen(port, "127.0.0.1", resolve);
  });
  return async () => {
    server.closeAllConnections();
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  };
}

test(
  "sandboxes stay unloaded until click or a later scroll",
  { tag: "@REQ-READ-008" },
  async ({ page }, testInfo) => {
    testInfo.setTimeout(120_000);
    await ensureBuild();
    const port = testInfo.project.name === "iphone-webkit" ? 4816 : 4815;
    const stop = await serve(port);
    try {
      const hits: string[] = [];
      page.on("request", (request) => {
        hits.push(request.url());
      });
      await page.goto(`http://127.0.0.1:${String(port)}/posts/sandbox-post/`);
      await page.waitForLoadState("load");
      await expect(
        page.getByRole("button", { name: "Load sandbox" }),
      ).toHaveCount(2);
      expect(hits.some((url) => /sandpack|godbolt/i.test(url))).toBe(false);
      const html = await page.content();
      expect(html.toLowerCase()).not.toContain("sandpack");
      expect(html.toLowerCase()).not.toContain("godbolt");
      expect(html).not.toMatch(/<iframe/i);
      const host = page.locator("[data-sandbox]").first();
      await host.getByRole("button", { name: "Load sandbox" }).click();
      await expect
        .poll(
          () =>
            hits.some((url) => /sandpack|codesandbox\.io/i.test(url)),
          { timeout: 60_000 },
        )
        .toBe(true);
      await expect(host).toHaveAttribute("data-loaded", "1");
      const path = testInfo.outputPath("sandbox.png");
      await page.screenshot({ fullPage: true, path });
      await testInfo.attach("sandbox", { path, contentType: "image/png" });
    } finally {
      await stop();
    }
  },
);
