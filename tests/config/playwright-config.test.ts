import { devices } from "@playwright/test";
import { describe, expect, test } from "vitest";
import config from "../../playwright.config.ts";
import { SITES, siteUrl } from "../../automation/fixtures.ts";
import { bin, readRepoFile, readRepoJson, run } from "../helpers.ts";

const projects = config.projects ?? [];

function project(name: string): (typeof projects)[number] | undefined {
  return projects.find((entry) => entry.name === name);
}

const webServers = Array.isArray(config.webServer)
  ? config.webServer
  : [config.webServer];

describe("playwright config", () => {
  test("[REQ-HAR-006] the run settings, output folders, reporters, and screenshot capture match the spec", () => {
    expect(config.testDir).toBe("automation");
    expect(config.retries).toBe(0);
    expect(config.fullyParallel).toBe(true);
    expect(config.forbidOnly).toBe(!!process.env["CI"]);
    expect(config.outputDir).toBe("test-results");
    expect(config.reporter).toEqual([
      ["list"],
      ["html", { outputFolder: "playwright-report", open: "never" }],
    ]);
    expect(config.use).toEqual({
      screenshot: "on",
      trace: "retain-on-failure",
    });
  });

  test("[REQ-HAR-006] three projects: desktop-chromium, iphone-webkit on iPhone 15, and seo", () => {
    expect(projects.map((entry) => entry.name)).toEqual([
      "desktop-chromium",
      "iphone-webkit",
      "seo",
    ]);
    expect(project("desktop-chromium")?.use).toEqual({
      ...devices["Desktop Chrome"],
    });
    expect(project("seo")?.use).toEqual({ ...devices["Desktop Chrome"] });
    const iphone = project("iphone-webkit")?.use;
    expect(iphone).toEqual({ ...devices["iPhone 15"] });
    expect(iphone?.defaultBrowserType).toBe("webkit");
    expect(iphone?.isMobile).toBe(true);
    expect(project("desktop-chromium")?.use?.defaultBrowserType).toBe(
      "chromium",
    );
  });

  test("[REQ-HAR-006] testMatch globs keep each project to its automation folders", () => {
    expect(project("desktop-chromium")?.testMatch).toEqual([
      "automation/main/**/*.spec.ts",
      "automation/blog/**/*.spec.ts",
    ]);
    expect(project("iphone-webkit")?.testMatch).toEqual([
      "automation/main/**/*.spec.ts",
      "automation/blog/**/*.spec.ts",
      "automation/viewport/**/*.spec.ts",
    ]);
    expect(project("seo")?.testMatch).toEqual(["automation/seo/**/*.spec.ts"]);
  });

  test("[REQ-HAR-006] webServer serves static ports 4810 to 4813 plus activity fixtures on 4819 and 4820, and the blog dev server on 4814", () => {
    expect(
      webServers.map((server) => ({
        command: server?.command,
        url: server?.url,
        reuse: server?.reuseExistingServer,
      })),
    ).toEqual([
      ...[
        ["apps/main/dist", 4810],
        ["apps/blog/dist", 4811],
        ["tests/fixtures/seo-site", 4812],
        ["tests/fixtures/blog-dist", 4813],
        ["tests/fixtures/main-activity-dist", 4819],
        ["tests/fixtures/main-activity-empty-dist", 4820],
      ].map(([root, port]) => ({
        command: `node --disable-warning=ExperimentalWarning scripts/serve/static.ts --root ${String(root)} --port ${String(port)} --host 127.0.0.1`,
        url: `http://127.0.0.1:${String(port)}/`,
        reuse: !process.env["CI"],
      })),
      {
        command:
          "pnpm --filter @abindran/blog dev -- --host 127.0.0.1 --port 4814",
        url: "http://127.0.0.1:4814/keystatic/",
        reuse: !process.env["CI"],
      },
      {
        command:
          "pnpm exec wrangler pages dev ./dist --cwd apps/blog --port 8788 --ip 127.0.0.1",
        url: "http://127.0.0.1:8788/keystatic/",
        reuse: !process.env["CI"],
      },
    ]);
    expect(siteUrl("main")).toBe("http://127.0.0.1:4810");
    expect(siteUrl("blog")).toBe("http://127.0.0.1:4811");
    expect(siteUrl("fixture")).toBe("http://127.0.0.1:4812");
    expect(siteUrl("blogFixtures")).toBe("http://127.0.0.1:4813");
    expect(siteUrl("mainActivity")).toBe("http://127.0.0.1:4819");
    expect(siteUrl("mainActivityEmpty")).toBe("http://127.0.0.1:4820");
    expect(SITES.mainActivity.origin).toBe("https://abindran.com");
    expect(SITES.mainActivityEmpty.origin).toBe("https://abindran.com");
    expect(SITES.main.origin).toBe("https://abindran.com");
    expect(SITES.blog.origin).toBe("https://blog.abindran.com");
  });

  test(
    "[REQ-HAR-006] the config does no file system check, so it loads and lists tests with no dist present",
    { timeout: 120_000 },
    () => {
      const source = readRepoFile("playwright.config.ts");
      expect(source).not.toMatch(/node:fs|existsSync|statSync|readdirSync/);
      const fixtures = readRepoFile("automation/fixtures.ts");
      expect(fixtures).not.toMatch(/^import /m);
      const listed = run(bin("playwright"), [
        "test",
        "--list",
        "--reporter=json",
      ]);
      expect(listed.status).toBe(0);
      const report = JSON.parse(listed.stdout) as { errors?: unknown[] };
      expect(report.errors ?? []).toEqual([]);
    },
  );

  test("[REQ-HAR-006] e2e runs both viewport projects and seo:test runs the seo project", () => {
    const { scripts } = readRepoJson<{ scripts: Record<string, string> }>(
      "package.json",
    );
    expect(scripts["e2e"]).toBe(
      "playwright test --project=desktop-chromium --project=iphone-webkit",
    );
    expect(scripts["seo:test"]).toBe("playwright test --project=seo");
    expect(scripts["seo:check"]).toBe(
      "pnpm build && pnpm --filter @abindran/blog build:fixture && pnpm activity:build-fixture && pnpm activity:build-empty-fixture && pnpm seo:test",
    );
  });
});
