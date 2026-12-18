import {
  chmodSync,
  copyFileSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { delimiter, join } from "node:path";
import { describe, expect, test } from "vitest";
import { ROOT, readRepoJson, run, useTempDirs } from "../helpers.ts";

const HOOK_COMMANDS = [
  "run format:check",
  "run lint",
  "run lint:styles",
  "run lint:design-values",
];

const FORMAT_HINT = "run pnpm format, then stage the changes";

const tempDir = useTempDirs();

interface Repo {
  readonly dir: string;
  readonly log: string;
  readonly git: (args: string[], fail?: string) => ReturnType<typeof run>;
  readonly commits: () => number;
}

function repo(): Repo {
  const dir = tempDir();
  const stubs = join(dir, ".stubs");
  const log = join(stubs, "calls.log");
  mkdirSync(stubs);
  writeFileSync(
    join(stubs, "pnpm"),
    [
      "#!/bin/sh",
      'echo "$*" >> "$HOOK_LOG"',
      'if [ "$2" = "$FAIL_SCRIPT" ]; then',
      '  echo "stub $2 failed"',
      "  exit 1",
      "fi",
      "exit 0",
      "",
    ].join("\n"),
  );
  chmodSync(join(stubs, "pnpm"), 0o755);
  writeFileSync(log, "");
  mkdirSync(join(dir, ".githooks"));
  copyFileSync(
    join(ROOT, ".githooks/pre-commit"),
    join(dir, ".githooks/pre-commit"),
  );
  chmodSync(
    join(dir, ".githooks/pre-commit"),
    statSync(join(ROOT, ".githooks/pre-commit")).mode,
  );
  writeFileSync(join(dir, ".gitignore"), ".stubs/\n");
  const git = (args: string[], fail = ""): ReturnType<typeof run> =>
    run(
      "git",
      [
        "-c",
        "user.name=Hook Test",
        "-c",
        "user.email=hook@example.test",
        "-c",
        "commit.gpgsign=false",
        ...args,
      ],
      {
        cwd: dir,
        env: {
          PATH: `${stubs}${delimiter}${process.env["PATH"] ?? ""}`,
          HOOK_LOG: log,
          FAIL_SCRIPT: fail,
        },
      },
    );
  expect(git(["init", "-q", "-b", "main"]).status).toBe(0);
  const prepare =
    readRepoJson<{ scripts: Record<string, string> }>("package.json").scripts[
      "prepare"
    ] ?? "";
  expect(run("sh", ["-c", prepare], { cwd: dir }).status).toBe(0);
  writeFileSync(join(dir, "file.txt"), "content\n");
  expect(git(["add", "-A"]).status).toBe(0);
  const commits = (): number => {
    const result = git(["rev-list", "--count", "HEAD"]);
    return result.status === 0 ? Number(result.stdout.trim()) : 0;
  };
  return { dir, log, git, commits };
}

function calls(log: string): string[] {
  return readFileSync(log, "utf8").split("\n").filter(Boolean);
}

describe("pre-commit hook", () => {
  test("[REQ-HAR-011] prepare sets core.hooksPath to .githooks", () => {
    const { git } = repo();
    expect(git(["config", "core.hooksPath"]).stdout.trim()).toBe(".githooks");
    expect(
      readRepoJson<{ scripts: Record<string, string> }>("package.json").scripts[
        "prepare"
      ],
    ).toBe("git config core.hooksPath .githooks");
  });

  test("[REQ-HAR-011] the hook is a POSIX sh file with mode 0755", () => {
    const path = join(ROOT, ".githooks/pre-commit");
    expect(statSync(path).mode & 0o777).toBe(0o755);
    expect(readFileSync(path, "utf8").split("\n")[0]).toBe("#!/bin/sh");
  });

  test("[REQ-HAR-011] passing commands allow the commit, run in order", () => {
    const { git, log, commits } = repo();
    const result = git(["commit", "-q", "-m", "pass"]);
    expect(result.status).toBe(0);
    expect(commits()).toBe(1);
    expect(calls(log)).toEqual(HOOK_COMMANDS);
  });

  test("[REQ-HAR-011] a failing format check aborts the commit and prints the format hint", () => {
    const { git, log, commits } = repo();
    const result = git(["commit", "-q", "-m", "format"], "format:check");
    expect(result.status).not.toBe(0);
    expect(`${result.stdout}${result.stderr}`).toContain(
      "stub format:check failed",
    );
    expect(result.stderr).toContain(FORMAT_HINT);
    expect(commits()).toBe(0);
    expect(calls(log)).toEqual(["run format:check"]);
  });

  test("[REQ-HAR-011] a staged change that breaks lint aborts the commit with the lint output", () => {
    const { git, log, commits } = repo();
    const result = git(["commit", "-q", "-m", "lint"], "lint");
    expect(result.status).not.toBe(0);
    expect(`${result.stdout}${result.stderr}`).toContain("stub lint failed");
    expect(result.stderr).not.toContain(FORMAT_HINT);
    expect(commits()).toBe(0);
    expect(calls(log)).toEqual(["run format:check", "run lint"]);
  });

  test("[REQ-HAR-011] a failing style lint or design-value scan aborts the commit", () => {
    for (const [index, script] of [
      "lint:styles",
      "lint:design-values",
    ].entries()) {
      const { git, log, commits } = repo();
      expect(git(["commit", "-q", "-m", script], script).status).not.toBe(0);
      expect(commits()).toBe(0);
      expect(calls(log)).toEqual(HOOK_COMMANDS.slice(0, index + 3));
    }
  });

  test("[REQ-HAR-011] git commit --no-verify skips the hook", () => {
    const { git, log, commits } = repo();
    expect(
      git(["commit", "-q", "--no-verify", "-m", "skip"], "lint").status,
    ).toBe(0);
    expect(commits()).toBe(1);
    expect(calls(log)).toEqual([]);
  });
});
