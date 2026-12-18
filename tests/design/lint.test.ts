import { describe, expect, test } from "vitest";
import {
  DESIGN_FILE,
  designmdBin,
  evaluate,
  lintDesign,
  main,
  runDesignmd,
} from "../../scripts/design/lint.ts";
import { captureOutput } from "../helpers.ts";

const ERROR_FIXTURE = "tests/fixtures/design/error.md";
const WARNING_FIXTURE = "tests/fixtures/design/warning.md";

function report(summary: unknown, findings: unknown[] = []): string {
  return JSON.stringify({ findings, summary });
}

describe("design:lint", () => {
  test("[REQ-HAR-004] the current SDD/design/DESIGN.md reports zero errors and zero warnings", () => {
    expect(DESIGN_FILE).toBe("SDD/design/DESIGN.md");
    expect(lintDesign(DESIGN_FILE)).toEqual([]);
    const cli = captureOutput(() => main([]));
    expect(cli.result).toBe(0);
    expect(cli.stderr).toBe("");
  });

  test("[REQ-HAR-004] a fixture with an error fails", () => {
    expect(lintDesign(ERROR_FIXTURE)).toEqual([
      `design:lint: ${ERROR_FIXTURE}: error components.card: Reference {colors.missing} does not resolve to any defined token.`,
      `design:lint: ${ERROR_FIXTURE}: 1 error(s)`,
    ]);
    const cli = captureOutput(() => main([ERROR_FIXTURE]));
    expect(cli.result).toBe(1);
    expect(cli.stderr).toContain(`design:lint: ${ERROR_FIXTURE}: 1 error(s)\n`);
  });

  test("[REQ-HAR-004] a fixture with a warning fails", () => {
    const failures = lintDesign(WARNING_FIXTURE);
    expect(failures[0]).toMatch(
      new RegExp(
        `^design:lint: ${WARNING_FIXTURE}: warning -: Section 'Layout' appears before 'Colors'`,
      ),
    );
    expect(failures.at(-1)).toBe(
      `design:lint: ${WARNING_FIXTURE}: 1 warning(s)`,
    );
  });

  test("[REQ-HAR-004] info findings pass", () => {
    expect(
      evaluate("x.md", {
        status: 0,
        stdout: report({ errors: 0, warnings: 0, infos: 2 }, [
          { severity: "info", message: "summary" },
        ]),
        stderr: "",
      }),
    ).toEqual([]);
  });

  test("[REQ-HAR-004] it fails when designmd cannot run, prints non-JSON, or has no summary", () => {
    expect(
      evaluate("x.md", {
        status: null,
        stdout: "",
        stderr: "",
        error: new Error("spawn failed"),
      }),
    ).toEqual(["design:lint: x.md: designmd could not run: spawn failed"]);
    expect(
      evaluate("x.md", { status: 1, stdout: "not json", stderr: "" }),
    ).toEqual(["design:lint: x.md: designmd output is not JSON"]);
    for (const stdout of [
      "null",
      "{}",
      report({ errors: "1", warnings: 0 }),
      report({ errors: 0, warnings: -1 }),
      report({ errors: 0.5, warnings: 0 }),
    ]) {
      expect(evaluate("x.md", { status: 0, stdout, stderr: "" })).toEqual([
        "design:lint: x.md: designmd output has no summary",
      ]);
    }
  });

  test("[REQ-HAR-004] counts fail even when findings are missing", () => {
    expect(
      evaluate("x.md", {
        status: 1,
        stdout: JSON.stringify({
          summary: { errors: 2, warnings: 1 },
          findings: "none",
        }),
        stderr: "",
      }),
    ).toEqual([
      "design:lint: x.md: 2 error(s)",
      "design:lint: x.md: 1 warning(s)",
    ]);
  });

  test("[REQ-HAR-004] designmd resolves to the installed @google/design.md entry and runs", () => {
    expect(designmdBin()).toMatch(
      /@google[\\/]design\.md[\\/]dist[\\/]index\.js$/,
    );
    const result = runDesignmd(DESIGN_FILE);
    expect(result.error).toBeUndefined();
    expect(JSON.parse(result.stdout)).toHaveProperty("summary");
  });
});
