import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

/**
 * Official change types read from a squash commit subject.
 */
export type ChangeType =
  "FEATURE" | "BUGFIX" | "BUILD" | "ENHANCEMENT" | "HOTFIX" | "DOCS";

/**
 * Version bump of one change type.
 */
export type Bump = "minor" | "patch" | "none";

/**
 * Bump per change type, from the release rules in the git skill.
 */
export const BUMPS: Readonly<Record<ChangeType, Bump>> = {
  FEATURE: "minor",
  ENHANCEMENT: "minor",
  BUGFIX: "patch",
  HOTFIX: "patch",
  BUILD: "patch",
  DOCS: "none",
};

/**
 * First release version when no release tag exists.
 */
export const FIRST_RELEASE = "v0.1.0";

const SUBJECT = /^\[(FEATURE|BUGFIX|BUILD|ENHANCEMENT|HOTFIX|DOCS)\] \S/;
const RELEASE_TAG = /^v(\d+)\.(\d+)\.(\d+)$/;

/**
 * Reads the change type of a commit subject.
 *
 * @param subject - A first-parent commit subject.
 * @returns The change type, or `null` when the subject has no valid `[TYPE]`
 * prefix. Such a subject is skipped, per OQ-6.
 */
export function changeType(subject: string): ChangeType | null {
  const type = SUBJECT.exec(subject)?.[1];
  return type === undefined ? null : (type as ChangeType);
}

/**
 * Picks the highest bump across commit subjects.
 *
 * @param subjects - First-parent commit subjects since the last release tag.
 * @returns The highest bump. Subjects without a valid prefix count as `none`.
 */
export function highestBump(subjects: readonly string[]): Bump {
  let bump: Bump = "none";
  for (const subject of subjects) {
    const type = changeType(subject);
    const next = type === null ? "none" : BUMPS[type];
    if (next === "minor") {
      return "minor";
    }
    if (next === "patch") {
      bump = "patch";
    }
  }
  return bump;
}

/**
 * Picks the highest release tag.
 *
 * @param tags - Tag names.
 * @returns The highest `vX.Y.Z` tag, or `null` when there is none.
 */
export function latestTag(tags: readonly string[]): string | null {
  let best: { readonly tag: string; readonly parts: readonly number[] } | null =
    null;
  for (const raw of tags) {
    const tag = raw.trim();
    const match = RELEASE_TAG.exec(tag);
    if (match === null) {
      continue;
    }
    const parts = [Number(match[1]), Number(match[2]), Number(match[3])];
    const order = best === null ? 1 : compareVersions(parts, best.parts);
    if (order > 0) {
      best = { tag, parts };
    }
  }
  return best?.tag ?? null;
}

function compareVersions(a: readonly number[], b: readonly number[]): number {
  for (let index = 0; index < 3; index += 1) {
    const difference = (a[index] ?? 0) - (b[index] ?? 0);
    if (difference !== 0) {
      return difference;
    }
  }
  return 0;
}

/**
 * Computes the next release version.
 *
 * @param tag - The highest release tag reachable from the commit, or `null`.
 * @param subjects - First-parent commit subjects after that tag.
 * @returns `vX.Y.Z`, or `none` when every subject maps to `none`.
 */
export function nextVersion(
  tag: string | null,
  subjects: readonly string[],
): string {
  const bump = highestBump(subjects);
  if (bump === "none") {
    return "none";
  }
  const match = tag === null ? null : RELEASE_TAG.exec(tag);
  if (match === null) {
    return FIRST_RELEASE;
  }
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  return bump === "minor"
    ? `v${String(major)}.${String(minor + 1)}.0`
    : `v${String(major)}.${String(minor)}.${String(patch + 1)}`;
}

/**
 * Runs git and returns its stdout.
 */
export type Git = (args: readonly string[]) => string;

/**
 * Runs git in a directory.
 *
 * @param cwd - The repository directory.
 * @returns A {@link Git} function.
 */
export function gitIn(cwd: string): Git {
  return (args) => execFileSync("git", [...args], { cwd, encoding: "utf8" });
}

/**
 * Reads the release history of a commit.
 *
 * @param git - Runs git.
 * @param to - The commit to release.
 * @returns The highest release tag merged into the commit, and the
 * first-parent subjects after it, or from the root when there is no tag.
 */
export function readHistory(
  git: Git,
  to: string,
): { readonly tag: string | null; readonly subjects: string[] } {
  const tag = latestTag(
    git(["tag", "--merged", to, "--list", "v*"]).split("\n"),
  );
  const range = tag === null ? to : `${tag}..${to}`;
  const subjects = git(["log", "--first-parent", "--format=%s", range, "--"])
    .split("\n")
    .filter((subject) => subject !== "");
  return { tag, subjects };
}

/**
 * Parses `--to <commit>`.
 *
 * @param argv - Arguments after the script path.
 * @returns The commit, or an error message.
 */
export function parseArgs(
  argv: readonly string[],
): string | { readonly error: string } {
  if (argv.length === 0) {
    return "HEAD";
  }
  if (
    argv.length === 2 &&
    argv[0] === "--to" &&
    argv[1] !== undefined &&
    argv[1] !== ""
  ) {
    return argv[1];
  }
  return { error: "usage: release:next-version [--to <commit>]" };
}

/**
 * Runs the next-version command line.
 *
 * @param argv - Arguments after the script path.
 * @param git - Runs git.
 * @returns The process exit code.
 */
export function main(argv: readonly string[], git: Git): number {
  const to = parseArgs(argv);
  if (typeof to !== "string") {
    process.stderr.write(`release:next-version: ${to.error}\n`);
    return 1;
  }
  try {
    const { tag, subjects } = readHistory(git, to);
    process.stdout.write(`${nextVersion(tag, subjects)}\n`);
    return 0;
  } catch (error) {
    process.stderr.write(
      `release:next-version: ${to}: ${error instanceof Error ? error.message.trim() : String(error)}\n`,
    );
    return 1;
  }
}

if (import.meta.url === pathToFileURL(resolve(process.argv[1] ?? "")).href) {
  process.exitCode = main(process.argv.slice(2), gitIn(process.cwd()));
}
