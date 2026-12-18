import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, vi } from "vitest";

/**
 * Absolute path of the repository root.
 */
export const ROOT = resolve(import.meta.dirname, "..");

/**
 * Reads a repository file as UTF-8 text.
 *
 * @param path - Path relative to the repository root.
 * @returns The file text.
 */
export function readRepoFile(path: string): string {
  return readFileSync(join(ROOT, path), "utf8");
}

/**
 * Reads and parses a repository JSON file.
 *
 * @param path - Path relative to the repository root.
 * @returns The parsed value.
 */
export function readRepoJson<T>(path: string): T {
  return JSON.parse(readRepoFile(path)) as T;
}

/**
 * Creates temporary directories that are removed after each test.
 *
 * @returns A function that creates one temporary directory.
 */
export function useTempDirs(): (prefix?: string) => string {
  const created: string[] = [];
  afterEach(() => {
    for (const dir of created.splice(0)) {
      rmSync(dir, { recursive: true, force: true });
    }
  });
  return (prefix = "abindran-test-") => {
    const dir = mkdtempSync(join(tmpdir(), prefix));
    created.push(dir);
    return dir;
  };
}

/**
 * Captures everything written to stdout and stderr while a function runs.
 *
 * @param run - The function to run.
 * @returns The function's result and the captured text.
 */
export function captureOutput<T>(run: () => T): {
  readonly result: T;
  readonly stdout: string;
  readonly stderr: string;
} {
  let stdout = "";
  let stderr = "";
  const out = vi
    .spyOn(process.stdout, "write")
    .mockImplementation((chunk: string | Uint8Array) => {
      stdout += String(chunk);
      return true;
    });
  const err = vi
    .spyOn(process.stderr, "write")
    .mockImplementation((chunk: string | Uint8Array) => {
      stderr += String(chunk);
      return true;
    });
  try {
    return { result: run(), stdout, stderr };
  } finally {
    out.mockRestore();
    err.mockRestore();
  }
}

/**
 * Result of a child process run.
 */
export interface RunResult {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

/**
 * Runs a command and waits for it.
 *
 * @param command - The executable.
 * @param args - Its arguments.
 * @param options - Working directory and extra environment.
 * @returns The exit status and output.
 */
export function run(
  command: string,
  args: readonly string[],
  options: {
    readonly cwd?: string;
    readonly env?: Readonly<Record<string, string>>;
  } = {},
): RunResult {
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined && !key.startsWith("GIT_")) {
      env[key] = value;
    }
  }
  const result = spawnSync(command, [...args], {
    cwd: options.cwd ?? ROOT,
    env: { ...env, ...options.env },
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  return {
    status: result.status,
    stdout: result.stdout,
    stderr: result.stderr,
  };
}

/**
 * Path of a binary installed in the root `node_modules/.bin`.
 *
 * @param name - The binary name.
 * @returns Its absolute path.
 */
export function bin(name: string): string {
  return join(ROOT, "node_modules", ".bin", name);
}

/**
 * Imports a module by absolute path without static type resolution.
 *
 * @param path - Path relative to the repository root.
 * @returns The module namespace.
 */
export async function importRepoModule<T>(path: string): Promise<T> {
  const url = new URL(`file://${join(ROOT, path)}`).href;
  return (await import(url)) as T;
}
