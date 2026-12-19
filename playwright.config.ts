import { defineConfig, devices } from "@playwright/test";
import { SITES } from "./automation/fixtures.ts";

export default defineConfig({
  testDir: "automation",
  forbidOnly: !!process.env["CI"],
  retries: 0,
  fullyParallel: true,
  outputDir: "test-results",
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
  ],
  use: {
    screenshot: "on",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop-chromium",
      use: { ...devices["Desktop Chrome"] },
      testMatch: [
        "automation/main/**/*.spec.ts",
        "automation/blog/**/*.spec.ts",
      ],
    },
    {
      name: "iphone-webkit",
      use: { ...devices["iPhone 15"] },
      testMatch: [
        "automation/main/**/*.spec.ts",
        "automation/blog/**/*.spec.ts",
        "automation/viewport/**/*.spec.ts",
      ],
    },
    {
      name: "seo",
      use: { ...devices["Desktop Chrome"] },
      testMatch: ["automation/seo/**/*.spec.ts"],
    },
  ],
  webServer: [
    ...Object.values(SITES).map((site) => ({
      command: `node --disable-warning=ExperimentalWarning scripts/serve/static.ts --root ${site.root} --port ${String(site.port)} --host 127.0.0.1`,
      url: `http://127.0.0.1:${String(site.port)}/`,
      reuseExistingServer: !process.env["CI"],
    })),
    {
      command:
        "pnpm --filter @abindran/blog dev -- --host 127.0.0.1 --port 4814",
      url: "http://127.0.0.1:4814/keystatic/",
      reuseExistingServer: !process.env["CI"],
      timeout: 180_000,
    },
    {
      command:
        "pnpm exec wrangler pages dev ./dist --cwd apps/blog --port 8788 --ip 127.0.0.1",
      url: "http://127.0.0.1:8788/keystatic/",
      reuseExistingServer: !process.env["CI"],
      timeout: 180_000,
    },
  ],
});
