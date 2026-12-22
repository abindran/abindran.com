import { describe, expect, test } from "vitest";
import { readRepoFile } from "../helpers.ts";
import { runCommands, stepIndex, workflowJobs } from "../workflow-text.ts";

const ci = readRepoFile(".github/workflows/ci.yml");
const jobs = workflowJobs(ci);

const SETUP = [
  "uses: actions/checkout@",
  "uses: actions/setup-node@",
  "run: corepack enable",
  "uses: actions/cache@",
  "run: pnpm install --frozen-lockfile",
];

const JOB_COMMANDS: Record<string, readonly string[]> = {
  static: [
    "pnpm tokens:check",
    "pnpm typecheck",
    "pnpm lint",
    "pnpm format:check",
    "pnpm lint:styles",
    "pnpm lint:design-values",
    "pnpm design:lint",
    "pnpm design:drift",
  ],
  unit: ["pnpm test:coverage"],
  build: ["pnpm build"],
  e2e: [
    "pnpm exec playwright install --with-deps chromium webkit",
    "pnpm --filter @abindran/blog build:fixture",
    "pnpm --filter @abindran/blog build:phase-b",
    "pnpm activity:build-fixture",
    "pnpm activity:build-empty-fixture",
    "pnpm e2e",
  ],
  seo: [
    "pnpm exec playwright install --with-deps chromium",
    "pnpm --filter @abindran/blog build:fixture",
    "pnpm activity:build-fixture",
    "pnpm activity:build-empty-fixture",
    "pnpm seo:test",
  ],
  traceability: ["pnpm traceability"],
};

describe("CI workflow", () => {
  test("[REQ-HAR-008] CI runs on pull requests to main, pushes to main, and manual dispatch, with read-only contents", () => {
    expect(ci.startsWith("name: CI\n")).toBe(true);
    expect(ci).toContain(
      [
        "on:",
        "  pull_request:",
        "    branches: [main]",
        "    types: [opened, synchronize, reopened]",
        "  push:",
        "    branches: [main]",
        "  workflow_dispatch:",
      ].join("\n"),
    );
    expect(ci).toContain("permissions:\n  contents: read\n");
    expect(ci).not.toMatch(/secrets\./);
  });

  test("[REQ-HAR-008] cancel-in-progress is true only for pull_request events, grouped by workflow and ref", () => {
    expect(ci).toContain(
      [
        "concurrency:",
        "  group: ${{ github.workflow }}-${{ github.ref }}",
        "  cancel-in-progress: ${{ github.event_name == 'pull_request' }}",
      ].join("\n"),
    );
  });

  test("[REQ-HAR-008] the jobs are static, unit, build, e2e, seo, traceability, and ci-pass on ubuntu-24.04 with a 20 minute timeout", () => {
    expect([...jobs.keys()]).toEqual([
      "static",
      "unit",
      "build",
      "e2e",
      "seo",
      "traceability",
      "ci-pass",
    ]);
    for (const job of jobs.values()) {
      expect(job.text).toContain("    runs-on: ubuntu-24.04");
      expect(job.text).toContain("    timeout-minutes: 20");
    }
  });

  test("[REQ-HAR-008] every check job runs the shared setup in order before its commands", () => {
    for (const name of Object.keys(JOB_COMMANDS)) {
      const job = jobs.get(name);
      const order = SETUP.map((fragment) => stepIndex(job, fragment));
      expect(order.every((index) => index >= 0)).toBe(true);
      expect([...order].sort((a, b) => a - b)).toEqual(order);
      expect(job?.text).toContain("node-version-file: .nvmrc");
      expect(job?.text).toContain("hashFiles('pnpm-lock.yaml')");
      const install = order.at(-1) ?? -1;
      const first = stepIndex(job, `run: ${JOB_COMMANDS[name]?.[0] ?? ""}`);
      expect(first).toBeGreaterThan(install);
    }
  });

  test("[REQ-HAR-008] every check command is a step in its job, in order", () => {
    for (const [name, commands] of Object.entries(JOB_COMMANDS)) {
      const run = runCommands(jobs.get(name)).filter(
        (command) =>
          command !== "corepack enable" &&
          command !== "pnpm install --frozen-lockfile" &&
          !command.startsWith("echo "),
      );
      expect(run).toEqual(commands);
    }
  });

  test("[REQ-HAR-008] traceability installs no browser", () => {
    expect(jobs.get("traceability")?.text).not.toMatch(/playwright install/);
  });

  test("[REQ-HAR-008] ci-pass always runs, needs every job, and fails unless each result is success", () => {
    const pass = jobs.get("ci-pass")?.text ?? "";
    expect(pass).toContain("    if: always()");
    expect(pass).toContain(
      "    needs: [static, unit, build, e2e, seo, traceability]",
    );
    expect(pass).toContain("${{ join(needs.*.result, ' ') }}");
    expect(pass).toContain('if [ "$result" != "success" ]; then');
    expect(pass).toContain("exit 1");
    expect(jobs.get("e2e")?.text).toContain("    needs: build");
    expect(jobs.get("seo")?.text).toContain("    needs: build");
  });

  test("[REQ-HAR-008] artifacts: coverage, site-dist, playwright-report, playwright-test-results, and seo-report with 14 day retention", () => {
    const uploads = [
      ...ci.matchAll(
        /uses: actions\/upload-artifact@[0-9a-f]{40}\n {8}with:\n {10}name: ([a-z-]+)/g,
      ),
    ].map((match) => match[1]);
    expect(uploads).toEqual([
      "coverage",
      "site-dist",
      "playwright-report",
      "playwright-test-results",
      "seo-report",
    ]);
    expect(ci.match(/retention-days: 14/g)?.length).toBe(uploads.length);
    const build = jobs.get("build")?.text ?? "";
    expect(build).toContain(
      "          path: |\n            apps/main/dist\n            apps/blog/dist\n          retention-days: 14\n          if-no-files-found: error",
    );
    for (const name of ["unit", "e2e", "seo"]) {
      const text = jobs.get(name)?.text ?? "";
      const always = text.match(/if: always\(\)/g)?.length ?? 0;
      expect(always).toBeGreaterThan(0);
      expect(text.match(/if-no-files-found: warn/g)?.length).toBe(always);
    }
  });

  test("[REQ-HAR-008] e2e and seo download site-dist with path: apps before Playwright runs", () => {
    for (const name of ["e2e", "seo"]) {
      const job = jobs.get(name);
      const download = stepIndex(job, "uses: actions/download-artifact@");
      expect(download).toBeGreaterThan(0);
      expect(job?.steps[download]).toContain("name: site-dist");
      expect(job?.steps[download]).toContain("path: apps");
      expect(stepIndex(job, "playwright install")).toBeGreaterThan(download);
    }
  });

  test("[REQ-HAR-008] every action is pinned to a full commit SHA", () => {
    const uses = ci.match(/uses: /g)?.length ?? 0;
    const pinned = ci.match(/uses: [^@\s]+@[0-9a-f]{40}(?:\s|$)/g)?.length ?? 0;
    expect(uses).toBeGreaterThan(0);
    expect(pinned).toBe(uses);
  });
});
