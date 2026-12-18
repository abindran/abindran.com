import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { findPackageJSON } from "node:module";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

/**
 * Default design document linted by `pnpm design:lint`.
 */
export const DESIGN_FILE = "SDD/design/DESIGN.md";

/**
 * Output of one `designmd lint` run.
 */
export interface CommandResult {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
  readonly error?: Error | undefined;
}

/**
 * Resolves the `designmd` command line entry of the installed `@google/design.md`.
 *
 * @returns The absolute path of the package's `designmd` bin script.
 */
export function designmdBin(): string {
  const manifest = findPackageJSON("@google/design.md", import.meta.url);
  if (manifest === undefined) {
    throw new Error("@google/design.md is not installed");
  }
  const { bin } = JSON.parse(readFileSync(manifest, "utf8")) as {
    bin?: Readonly<Record<string, string>>;
  };
  const entry = bin?.["designmd"];
  if (entry === undefined) {
    throw new Error("@google/design.md has no designmd bin");
  }
  return resolve(dirname(manifest), entry);
}

/**
 * Runs `designmd lint --format json` on one file.
 *
 * @param file - The design document to lint.
 * @returns The command status and output.
 */
export function runDesignmd(file: string): CommandResult {
  const result = spawnSync(
    process.execPath,
    [designmdBin(), "lint", "--format", "json", file],
    { encoding: "utf8" },
  );
  return {
    status: result.status,
    stdout: result.stdout,
    stderr: result.stderr,
    error: result.error,
  };
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function field(value: unknown, key: string): unknown {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)[key]
    : undefined;
}

/**
 * Decides whether a `designmd lint` run passes.
 *
 * @param file - The linted file, used in failure lines.
 * @param result - The command result from {@link runDesignmd}.
 * @returns One failure line per error or warning finding and per non-zero
 * count, empty when there are zero errors and zero warnings.
 */
export function evaluate(file: string, result: CommandResult): string[] {
  if (result.error !== undefined) {
    return [
      `design:lint: ${file}: designmd could not run: ${result.error.message}`,
    ];
  }
  let report: unknown;
  try {
    report = JSON.parse(result.stdout);
  } catch {
    return [`design:lint: ${file}: designmd output is not JSON`];
  }
  const errors = field(field(report, "summary"), "errors");
  const warnings = field(field(report, "summary"), "warnings");
  if (!isCount(errors) || !isCount(warnings)) {
    return [`design:lint: ${file}: designmd output has no summary`];
  }
  const failures: string[] = [];
  const findings = field(report, "findings");
  for (const finding of Array.isArray(findings) ? findings : []) {
    const severity = field(finding, "severity");
    if (severity === "error" || severity === "warning") {
      const path = field(finding, "path");
      failures.push(
        `design:lint: ${file}: ${severity} ${typeof path === "string" ? path : "-"}: ${String(field(finding, "message"))}`,
      );
    }
  }
  if (errors > 0) {
    failures.push(`design:lint: ${file}: ${String(errors)} error(s)`);
  }
  if (warnings > 0) {
    failures.push(`design:lint: ${file}: ${String(warnings)} warning(s)`);
  }
  return failures;
}

/**
 * Lints a design document and returns its failures.
 *
 * @param file - The design document to lint.
 * @returns One failure line per problem, empty on success.
 */
export function lintDesign(file: string): string[] {
  return evaluate(file, runDesignmd(file));
}

/**
 * Runs the design lint command line.
 *
 * @param argv - Arguments after the script path. The first one overrides the file.
 * @returns The process exit code.
 */
export function main(argv: readonly string[]): number {
  const file = argv[0] ?? DESIGN_FILE;
  const failures = lintDesign(file);
  for (const failure of failures) {
    process.stderr.write(`${failure}\n`);
  }
  return failures.length > 0 ? 1 : 0;
}

if (import.meta.url === pathToFileURL(resolve(process.argv[1] ?? "")).href) {
  process.exitCode = main(process.argv.slice(2));
}
