import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  ACTIVE_PHASES,
  activeRequirements,
  collectTests,
  currentPhase,
  evaluate,
  localRunner,
  main,
  parsePlaywrightList,
  parseVitestList,
  requirementHeadings,
} from "../../scripts/traceability/check.ts";
import type {
  CommandOutput,
  ListedTest,
  Runner,
} from "../../scripts/traceability/check.ts";
import { ROOT, captureOutput, useTempDirs } from "../helpers.ts";

const tempDir = useTempDirs();

function vitestEntry(name: string, file = "tests/a.test.ts"): ListedTest {
  return {
    runner: "vitest",
    name,
    file,
    ids: [...name.matchAll(/\[(REQ-[A-Z]+-\d{3})\]/g)].map((m) => m[1] ?? ""),
  };
}

function playwrightEntry(
  ids: string[],
  file = "automation/a.spec.ts",
): ListedTest {
  return { runner: "playwright", name: "desktop > a", file, ids };
}

function write(root: string, path: string, text: string): void {
  mkdirSync(join(root, path, ".."), { recursive: true });
  writeFileSync(join(root, path), text);
}

function sddTree(): string {
  const root = tempDir();
  write(root, "SDD/specs/010-shipped/spec.md", "### REQ-AAA-001\n\ntext\n");
  write(
    root,
    "SDD/prd/020-review/spec.md",
    "# Spec\n\n### REQ-BBB-001\n\n### REQ-BBB-002  \n\n`REQ-BBB-009` is deferred.\n#### REQ-BBB-010\n",
  );
  write(
    root,
    "SDD/prd/020-review/status.md",
    "Current phase: Review the code\n",
  );
  write(root, "SDD/prd/030-plan/spec.md", "### REQ-CCC-001\n");
  write(root, "SDD/prd/030-plan/status.md", "Current phase: Plan\n");
  write(root, "SDD/prd/040-nospec/status.md", "Current phase: Implement\n");
  write(root, "SDD/prd/050-nostatus/spec.md", "### REQ-DDD-001\n");
  write(root, "SDD/prd/README.md", "### REQ-EEE-001\n");
  return root;
}

function fakeRunner(outputs: Record<string, CommandOutput>): Runner {
  return (bin) =>
    outputs[bin] ?? { status: 127, stdout: "", stderr: `${bin}: not found` };
}

const VITEST_OK = (root: string): CommandOutput => ({
  status: 0,
  stdout: JSON.stringify([
    { name: "a > [REQ-AAA-001] one", file: join(root, "tests/a.test.ts") },
    { name: "[REQ-BBB-001] [REQ-BBB-002] two", file: "tests/b.test.ts" },
  ]),
  stderr: "",
});

const PLAYWRIGHT_OK = (root: string): CommandOutput => ({
  status: 0,
  stdout: JSON.stringify({
    config: { rootDir: join(root, "automation") },
    suites: [
      {
        title: "home.spec.ts",
        specs: [
          {
            title: "home",
            file: "main/home.spec.ts",
            tags: ["@REQ-BBB-001"],
            tests: [{ projectName: "desktop-chromium" }],
          },
        ],
      },
    ],
  }),
  stderr: "",
});

describe("traceability", () => {
  test("[REQ-HAR-008] the active set is every shipped spec heading plus prd spec headings whose phase is active", () => {
    expect([...ACTIVE_PHASES]).toEqual([
      "Implement",
      "Tests",
      "Review the code",
      "Verify",
      "Deliver",
    ]);
    expect(activeRequirements(sddTree())).toEqual([
      "REQ-AAA-001",
      "REQ-BBB-001",
      "REQ-BBB-002",
    ]);
    expect(activeRequirements(tempDir())).toEqual([]);
  });

  test("[REQ-HAR-008] each active phase activates a prd spec and other phases do not", () => {
    for (const phase of [
      ...ACTIVE_PHASES,
      "Plan",
      "Review the plan",
      "Tasks",
    ]) {
      const root = tempDir();
      write(root, "SDD/prd/001-x/spec.md", "### REQ-XYZ-001\n");
      write(
        root,
        "SDD/prd/001-x/status.md",
        `# Status\n\nCurrent phase: ${phase}\n`,
      );
      expect(activeRequirements(root)).toEqual(
        (ACTIVE_PHASES as readonly string[]).includes(phase)
          ? ["REQ-XYZ-001"]
          : [],
      );
    }
  });

  test("[REQ-HAR-008] this repository's 001 spec is active with every REQ-HAR heading and no deferred REQ-HAR-009", () => {
    const active = activeRequirements(ROOT);
    const harness = [
      "001",
      "002",
      "003",
      "004",
      "005",
      "006",
      "007",
      "008",
      "010",
      "011",
      "012",
    ].map((n) => `REQ-HAR-${n}`);
    for (const id of harness) {
      expect(active).toContain(id);
    }
    expect(active).not.toContain("REQ-HAR-009");
    expect(active).toContain("REQ-READ-008");
    expect(active).toContain("REQ-XPOST-001");
    expect(active).toEqual(
      [
        ...harness,
        "REQ-ANA-001",
        "REQ-ANA-002",
        "REQ-BLOG-001",
        "REQ-BLOG-002",
        "REQ-BLOG-003",
        "REQ-BLOG-004",
        "REQ-BRAND-001",
        "REQ-CMS-001",
        "REQ-CMS-002",
        "REQ-CMS-003",
        "REQ-DES-001",
        "REQ-HEAT-001",
        "REQ-HEAT-002",
        "REQ-HEAT-003",
        "REQ-HEAT-004",
        "REQ-HEAT-005",
        "REQ-HEAT-006",
        "REQ-HEAT-007",
        "REQ-HEAT-008",
        "REQ-HEAT-009",
        "REQ-HEAT-010",
        "REQ-MAIN-001",
        "REQ-MAIN-002",
        "REQ-MAIN-003",
        "REQ-MAIN-004",
        "REQ-MAIN-005",
        "REQ-MAIN-006",
        "REQ-MAIN-007",
        "REQ-MAIN-008",
        "REQ-MAIN-009",
        "REQ-MAIN-010",
        "REQ-MAIN-011",
        "REQ-MAIN-012",
        "REQ-NWS-001",
        "REQ-READ-001",
        "REQ-READ-002",
        "REQ-READ-003",
        "REQ-READ-004",
        "REQ-READ-005",
        "REQ-READ-006",
        "REQ-READ-007",
        "REQ-READ-008",
        "REQ-SEO-001",
        "REQ-SEO-002",
        "REQ-SEO-003",
        "REQ-TELE-001",
        "REQ-TELE-002",
        "REQ-WAHELP-001",
        "REQ-XAUTH-001",
        "REQ-XAUTH-002",
        "REQ-XPOST-001",
        "REQ-XPOST-002",
        "REQ-XPOST-003",
      ].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)),
    );
  });

  test("[REQ-HAR-008] headings and the current phase are read from Markdown", () => {
    expect(
      requirementHeadings(
        "### REQ-A-001\n## REQ-A-002\n### REQ-AB-03\n### REQ-ab-004\n### REQ-AB-005 x\n### REQ-AB-006\n",
      ),
    ).toEqual(["REQ-A-001", "REQ-AB-006"]);
    expect(currentPhase("x\nCurrent phase:  Tests \n")).toBe("Tests");
    expect(currentPhase("no phase")).toBeNull();
  });

  test("[REQ-HAR-005] an untagged Vitest test fails and names that test", () => {
    const result = evaluate(
      ["REQ-AAA-001"],
      [
        vitestEntry("[REQ-AAA-001] tagged"),
        vitestEntry("untagged", "tests/u.test.ts"),
      ],
    );
    expect(result.failures).toEqual([
      "traceability: tests/u.test.ts: untagged: test has no [REQ-...] tag",
    ]);
  });

  test("[REQ-HAR-005] a Vitest test outside tests/ fails", () => {
    expect(
      evaluate(
        ["REQ-AAA-001"],
        [vitestEntry("[REQ-AAA-001] x", "src/x.test.ts")],
      ).failures,
    ).toEqual([
      "traceability: src/x.test.ts: [REQ-AAA-001] x: vitest test is outside tests/",
    ]);
  });

  test("[REQ-HAR-008] an untagged Playwright test or one outside automation/ fails", () => {
    expect(
      evaluate(
        ["REQ-AAA-001"],
        [
          playwrightEntry(["REQ-AAA-001"]),
          playwrightEntry([], "automation/b.spec.ts"),
          playwrightEntry(["REQ-AAA-001"], "e2e/c.spec.ts"),
        ],
      ).failures,
    ).toEqual([
      "traceability: automation/b.spec.ts: desktop > a: test has no @REQ-... tag",
      "traceability: e2e/c.spec.ts: desktop > a: playwright test is outside automation/",
    ]);
  });

  test("[REQ-HAR-008] an active requirement with no tagged test fails and names that requirement", () => {
    expect(
      evaluate(["REQ-AAA-001", "REQ-AAA-002"], [vitestEntry("[REQ-AAA-001] x")])
        .failures,
    ).toEqual([
      "traceability: REQ-AAA-002: active requirement has no tagged test",
    ]);
  });

  test("[REQ-HAR-008] a tag that names an ID that is not active fails", () => {
    expect(
      evaluate(["REQ-AAA-001"], [vitestEntry("[REQ-AAA-001] [REQ-HAR-009] x")])
        .failures,
    ).toEqual([
      "traceability: tests/a.test.ts: [REQ-AAA-001] [REQ-HAR-009] x: REQ-HAR-009 is not an active requirement",
    ]);
  });

  test("[REQ-HAR-008] counts are per test, with a repeated tag counted once", () => {
    const { failures, counts } = evaluate(
      ["REQ-AAA-001", "REQ-AAA-002"],
      [
        vitestEntry("[REQ-AAA-001] [REQ-AAA-001] x"),
        vitestEntry("[REQ-AAA-001] [REQ-AAA-002] y"),
        playwrightEntry(["REQ-AAA-002"]),
      ],
    );
    expect(failures).toEqual([]);
    expect([...counts]).toEqual([
      ["REQ-AAA-001", 2],
      ["REQ-AAA-002", 2],
    ]);
  });

  test("[REQ-HAR-005] vitest list --json output is parsed into tests with [REQ-...] IDs and repository-relative files", () => {
    const root = "/repo";
    expect(
      parseVitestList(
        JSON.stringify([
          {
            name: "s > [REQ-HAR-005] [REQ-HAR-008] t",
            file: "/repo/tests/x.test.ts",
          },
          { name: "plain", file: "tests/y.test.ts" },
          { file: 3 },
          null,
        ]),
        root,
      ),
    ).toEqual([
      {
        runner: "vitest",
        name: "s > [REQ-HAR-005] [REQ-HAR-008] t",
        file: "tests/x.test.ts",
        ids: ["REQ-HAR-005", "REQ-HAR-008"],
      },
      { runner: "vitest", name: "plain", file: "tests/y.test.ts", ids: [] },
      { runner: "vitest", name: "", file: "", ids: [] },
      { runner: "vitest", name: "", file: "", ids: [] },
    ]);
    expect(() => parseVitestList("{}", root)).toThrow("not an array");
  });

  test("[REQ-HAR-008] playwright test --list --reporter=json output is parsed per spec and project with @REQ-... tags", () => {
    const tests = parsePlaywrightList(
      JSON.stringify({
        config: { rootDir: "/repo/automation" },
        suites: [
          {
            title: "main/home.spec.ts",
            specs: [
              {
                title: "home",
                file: "main/home.spec.ts",
                tags: ["@REQ-HAR-001", "@slow", "REQ-HAR-006"],
                tests: [
                  { projectName: "desktop-chromium" },
                  { projectName: "iphone-webkit" },
                ],
              },
            ],
            suites: [
              {
                title: "group",
                specs: [
                  { title: "inner", file: "main/home.spec.ts", tests: [{}] },
                ],
                suites: [{ specs: [{ title: "deep" }] }],
              },
            ],
          },
        ],
      }),
      "/repo",
    );
    expect(tests).toEqual([
      {
        runner: "playwright",
        name: "desktop-chromium > home",
        file: "automation/main/home.spec.ts",
        ids: ["REQ-HAR-001", "REQ-HAR-006"],
      },
      {
        runner: "playwright",
        name: "iphone-webkit > home",
        file: "automation/main/home.spec.ts",
        ids: ["REQ-HAR-001", "REQ-HAR-006"],
      },
      {
        runner: "playwright",
        name: "group > inner",
        file: "automation/main/home.spec.ts",
        ids: [],
      },
      {
        runner: "playwright",
        name: "group > deep",
        file: "automation",
        ids: [],
      },
    ]);
    expect(parsePlaywrightList("{}", "/repo")).toEqual([]);
  });

  test("[REQ-HAR-008] list command failures and invalid JSON fail the check", () => {
    const root = tempDir();
    expect(
      collectTests(
        root,
        fakeRunner({
          vitest: {
            status: 1,
            stdout: "",
            stderr: "No test files found\nmore",
          },
          playwright: { status: 0, stdout: "not json", stderr: "" },
        }),
      ),
    ).toEqual({
      tests: [],
      failures: [
        "traceability: vitest list --json exited 1: No test files found",
        expect.stringMatching(
          /^traceability: playwright test --list --reporter=json output is not valid JSON: /,
        ),
      ],
    });
    expect(
      collectTests(
        root,
        fakeRunner({
          vitest: { status: 0, stdout: "{}", stderr: "" },
          playwright: { status: null, stdout: "", stderr: "  " },
        }),
      ).failures,
    ).toEqual([
      "traceability: vitest list --json output is not valid JSON: vitest list output is not an array",
      "traceability: playwright test --list --reporter=json exited null",
    ]);
  });

  test("[REQ-HAR-008] the command line prints one line per active requirement with its test count on pass", () => {
    const root = sddTree();
    const cli = captureOutput(() =>
      main(
        root,
        fakeRunner({
          vitest: VITEST_OK(root),
          playwright: PLAYWRIGHT_OK(root),
        }),
      ),
    );
    expect(cli.result).toBe(0);
    expect(cli.stderr).toBe("");
    expect(cli.stdout).toBe(
      [
        "traceability: REQ-AAA-001: 1 test(s)",
        "traceability: REQ-BBB-001: 2 test(s)",
        "traceability: REQ-BBB-002: 1 test(s)",
        "",
      ].join("\n"),
    );
  });

  test("[REQ-HAR-008] the command line exits 1 and prints every failure on stderr", () => {
    const root = sddTree();
    write(root, "SDD/prd/030-plan/status.md", "Current phase: Implement\n");
    const cli = captureOutput(() =>
      main(root, fakeRunner({ vitest: VITEST_OK(root) })),
    );
    expect(cli.result).toBe(1);
    expect(cli.stdout).toBe("");
    expect(cli.stderr).toBe(
      [
        "traceability: playwright test --list --reporter=json exited 127: playwright: not found",
        "traceability: REQ-CCC-001: active requirement has no tagged test",
        "",
      ].join("\n"),
    );
  });

  test("[REQ-HAR-008] the local runner runs a binary from node_modules/.bin in the root and reports a missing one", () => {
    const root = tempDir();
    write(
      root,
      "node_modules/.bin/fake",
      '#!/bin/sh\necho "$PWD $*"\necho err >&2\nexit 3\n',
    );
    chmodSync(join(root, "node_modules/.bin/fake"), 0o755);
    const runner = localRunner(root);
    const result = runner("fake", ["list", "--json"]);
    expect(result.status).toBe(3);
    expect(result.stdout.trim().endsWith("list --json")).toBe(true);
    expect(result.stderr).toBe("err\n");
    const missing = runner("absent", []);
    expect(missing.status).toBeNull();
    expect(missing.stderr).toMatch(/ENOENT/);
  });
});
