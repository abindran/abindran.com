import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

/**
 * `Current phase:` values in a feature `status.md` that make its spec's
 * requirements active.
 */
export const ACTIVE_PHASES = [
  "Implement",
  "Tests",
  "Review the code",
  "Verify",
  "Deliver",
] as const;

const REQ_HEADING = /^### (REQ-[A-Z]+-\d{3})\s*$/gm;
const VITEST_TAG = /\[(REQ-[A-Z]+-\d{3})\]/g;
const PLAYWRIGHT_TAG = /^@?(REQ-[A-Z]+-\d{3})$/;

/**
 * One test found by a test runner's list command.
 */
export interface ListedTest {
  readonly runner: "vitest" | "playwright";
  readonly name: string;
  readonly file: string;
  readonly ids: readonly string[];
}

/**
 * Output of one list command.
 */
export interface CommandOutput {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

/**
 * Runs a test runner's list command.
 */
export type Runner = (bin: string, args: readonly string[]) => CommandOutput;

function toPosix(path: string): string {
  return path.split(sep).join("/");
}

function directories(path: string): string[] {
  try {
    return readdirSync(path, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
  } catch {
    return [];
  }
}

/**
 * Lists the requirement IDs declared as `### REQ-...` headings in a spec.
 *
 * @param markdown - The spec text.
 * @returns The IDs in document order.
 */
export function requirementHeadings(markdown: string): string[] {
  return [...markdown.matchAll(REQ_HEADING)].map((match) => match[1] ?? "");
}

/**
 * Reads the `Current phase:` value of a feature status file.
 *
 * @param markdown - The `status.md` text.
 * @returns The phase, or `null` when the file has none.
 */
export function currentPhase(markdown: string): string | null {
  return /^Current phase:\s*(.+?)\s*$/m.exec(markdown)?.[1] ?? null;
}

/**
 * Collects the active requirement IDs of a repository.
 *
 * @param root - The repository root.
 * @returns Every `### REQ-...` heading in `SDD/specs/*\/spec.md`, and in
 * `SDD/prd/*\/spec.md` whose `status.md` phase is active, sorted.
 */
export function activeRequirements(root: string): string[] {
  const ids = new Set<string>();
  const read = (path: string): string | null =>
    existsSync(path) ? readFileSync(path, "utf8") : null;
  for (const feature of directories(join(root, "SDD", "specs"))) {
    const spec = read(join(root, "SDD", "specs", feature, "spec.md"));
    for (const id of requirementHeadings(spec ?? "")) {
      ids.add(id);
    }
  }
  for (const feature of directories(join(root, "SDD", "prd"))) {
    const spec = read(join(root, "SDD", "prd", feature, "spec.md"));
    const phase = currentPhase(
      read(join(root, "SDD", "prd", feature, "status.md")) ?? "",
    );
    if (
      spec !== null &&
      (ACTIVE_PHASES as readonly string[]).includes(phase ?? "")
    ) {
      for (const id of requirementHeadings(spec)) {
        ids.add(id);
      }
    }
  }
  return [...ids].sort();
}

/**
 * Parses `vitest list --json` output.
 *
 * @param json - The command's stdout.
 * @param root - The repository root, to make file paths relative.
 * @returns The listed tests with their `[REQ-...]` IDs.
 */
export function parseVitestList(json: string, root: string): ListedTest[] {
  const entries: unknown = JSON.parse(json);
  if (!Array.isArray(entries)) {
    throw new Error("vitest list output is not an array");
  }
  return entries.map((entry: unknown) => {
    const { name, file } = (entry ?? {}) as { name?: unknown; file?: unknown };
    const testName = typeof name === "string" ? name : "";
    const filePath = typeof file === "string" ? file : "";
    return {
      runner: "vitest",
      name: testName,
      file: toPosix(isAbsolute(filePath) ? relative(root, filePath) : filePath),
      ids: [...testName.matchAll(VITEST_TAG)].map((match) => match[1] ?? ""),
    };
  });
}

interface PlaywrightSuite {
  readonly title?: string;
  readonly specs?: readonly {
    readonly title?: string;
    readonly file?: string;
    readonly tags?: readonly string[];
    readonly tests?: readonly { readonly projectName?: string }[];
  }[];
  readonly suites?: readonly PlaywrightSuite[];
}

/**
 * Parses `playwright test --list --reporter=json` output.
 *
 * @param json - The command's stdout.
 * @param root - The repository root, to make file paths relative.
 * @returns One listed test per spec and project, with its `@REQ-...` tags.
 */
export function parsePlaywrightList(json: string, root: string): ListedTest[] {
  const report = JSON.parse(json) as {
    config?: { rootDir?: string };
    suites?: readonly PlaywrightSuite[];
  };
  const testDir = report.config?.rootDir ?? root;
  const tests: ListedTest[] = [];
  const visit = (suite: PlaywrightSuite, titles: readonly string[]): void => {
    for (const spec of suite.specs ?? []) {
      const file = toPosix(relative(root, resolve(testDir, spec.file ?? "")));
      const ids = (spec.tags ?? []).flatMap((tag) => {
        const id = PLAYWRIGHT_TAG.exec(tag)?.[1];
        return id === undefined ? [] : [id];
      });
      const projects = (spec.tests ?? []).map((test) => test.projectName ?? "");
      for (const project of projects.length > 0 ? projects : [""]) {
        tests.push({
          runner: "playwright",
          name: [project, ...titles, spec.title ?? ""]
            .filter(Boolean)
            .join(" > "),
          file,
          ids,
        });
      }
    }
    for (const child of suite.suites ?? []) {
      visit(child, [...titles, child.title ?? ""]);
    }
  };
  for (const suite of report.suites ?? []) {
    visit(suite, []);
  }
  return tests;
}

/**
 * Result of the traceability rules.
 */
export interface Evaluation {
  readonly failures: string[];
  readonly counts: ReadonlyMap<string, number>;
}

/**
 * Applies the traceability rules.
 *
 * @param active - Active requirement IDs.
 * @param tests - Every listed Vitest and Playwright test.
 * @returns Failure lines and the test count per active requirement.
 */
export function evaluate(
  active: readonly string[],
  tests: readonly ListedTest[],
): Evaluation {
  const failures: string[] = [];
  const counts = new Map(active.map((id) => [id, 0]));
  for (const test of tests) {
    const tree = test.runner === "vitest" ? "tests/" : "automation/";
    const location = `${test.file}: ${test.name}`;
    if (!test.file.startsWith(tree)) {
      failures.push(
        `traceability: ${location}: ${test.runner} test is outside ${tree}`,
      );
    }
    if (test.ids.length === 0) {
      failures.push(
        `traceability: ${location}: test has no ${test.runner === "vitest" ? "[REQ-...]" : "@REQ-..."} tag`,
      );
    }
    for (const id of new Set(test.ids)) {
      const count = counts.get(id);
      if (count === undefined) {
        failures.push(
          `traceability: ${location}: ${id} is not an active requirement`,
        );
      } else {
        counts.set(id, count + 1);
      }
    }
  }
  for (const [id, count] of counts) {
    if (count === 0) {
      failures.push(
        `traceability: ${id}: active requirement has no tagged test`,
      );
    }
  }
  return { failures, counts };
}

/**
 * Runs a repository-local binary from `node_modules/.bin`.
 *
 * @param root - The repository root.
 * @returns A runner for {@link collectTests}.
 */
export function localRunner(root: string): Runner {
  return (bin, args) => {
    const result = spawnSync(
      join(root, "node_modules", ".bin", bin),
      [...args],
      {
        cwd: root,
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
      },
    );
    return {
      status: result.status,
      stdout: result.stdout,
      stderr: result.error?.message ?? result.stderr,
    };
  };
}

/**
 * Lists every Vitest and Playwright test.
 *
 * @param root - The repository root.
 * @param run - Runs a list command.
 * @returns The tests, or failure lines when a list command fails.
 */
export function collectTests(
  root: string,
  run: Runner,
): { readonly tests: ListedTest[]; readonly failures: string[] } {
  const tests: ListedTest[] = [];
  const failures: string[] = [];
  const commands = [
    { bin: "vitest", args: ["list", "--json"], parse: parseVitestList },
    {
      bin: "playwright",
      args: ["test", "--list", "--reporter=json"],
      parse: parsePlaywrightList,
    },
  ] as const;
  for (const command of commands) {
    const output = run(command.bin, command.args);
    const label = `${command.bin} ${command.args.join(" ")}`;
    if (output.status !== 0) {
      const detail = output.stderr.trim().split("\n")[0] ?? "";
      failures.push(
        `traceability: ${label} exited ${String(output.status)}${detail === "" ? "" : `: ${detail}`}`,
      );
      continue;
    }
    try {
      tests.push(...command.parse(output.stdout, root));
    } catch (error) {
      failures.push(
        `traceability: ${label} output is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
  return { tests, failures };
}

/**
 * Runs the traceability check command line.
 *
 * @param root - The repository root.
 * @param run - Runs a list command.
 * @returns The process exit code.
 */
export function main(root: string, run: Runner): number {
  const active = activeRequirements(root);
  const collected = collectTests(root, run);
  const { failures, counts } = evaluate(active, collected.tests);
  const all = [...collected.failures, ...failures];
  for (const failure of all) {
    process.stderr.write(`${failure}\n`);
  }
  if (all.length > 0) {
    return 1;
  }
  for (const [id, count] of counts) {
    process.stdout.write(`traceability: ${id}: ${String(count)} test(s)\n`);
  }
  return 0;
}

if (import.meta.url === pathToFileURL(resolve(process.argv[1] ?? "")).href) {
  const root = process.cwd();
  process.exitCode = main(root, localRunner(root));
}
