import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  BUMPS,
  FIRST_RELEASE,
  changeType,
  gitIn,
  highestBump,
  latestTag,
  main,
  nextVersion,
  parseArgs,
  readHistory,
} from "../../scripts/release/next-version.ts";
import type { Git } from "../../scripts/release/next-version.ts";
import { captureOutput, run, useTempDirs } from "../helpers.ts";

const tempDir = useTempDirs();

function fakeGit(tags: string, log: string): { git: Git; calls: string[][] } {
  const calls: string[][] = [];
  const git: Git = (args) => {
    calls.push([...args]);
    return args[0] === "tag" ? tags : log;
  };
  return { git, calls };
}

function gitRepo(): {
  dir: string;
  commit: (subject: string) => void;
  tag: (name: string) => void;
} {
  const dir = tempDir();
  const git = (...args: string[]): void => {
    const result = run(
      "git",
      [
        "-c",
        "user.name=Release Test",
        "-c",
        "user.email=release@example.test",
        "-c",
        "commit.gpgsign=false",
        "-c",
        "tag.gpgsign=false",
        ...args,
      ],
      { cwd: dir },
    );
    expect(result.status).toBe(0);
  };
  git("init", "-q", "-b", "main");
  let count = 0;
  return {
    dir,
    commit: (subject) => {
      count += 1;
      writeFileSync(join(dir, "file.txt"), String(count));
      git("add", "-A");
      git("commit", "-q", "-m", subject);
    },
    tag: (name) => {
      git("tag", "-a", name, "-m", name);
    },
  };
}

describe("release:next-version", () => {
  test("[REQ-HAR-012] docs-only subjects since the last tag give none", () => {
    expect(
      nextVersion("v0.1.0", ["[DOCS] Update readme", "[DOCS] Fix typo"]),
    ).toBe("none");
  });

  test("[REQ-HAR-012] no tag with a feature gives v0.1.0", () => {
    expect(FIRST_RELEASE).toBe("v0.1.0");
    expect(nextVersion(null, ["[FEATURE] Harness and CI"])).toBe("v0.1.0");
    expect(nextVersion(null, ["[BUGFIX] First fix"])).toBe("v0.1.0");
  });

  test("[REQ-HAR-012] no tag with docs-only subjects gives none", () => {
    expect(nextVersion(null, ["[DOCS] Add PRD", "docs: draft spec"])).toBe(
      "none",
    );
    expect(nextVersion(null, [])).toBe("none");
  });

  test("[REQ-HAR-012] the highest bump wins", () => {
    expect(
      nextVersion("v1.2.3", ["[BUGFIX] a", "[FEATURE] b", "[DOCS] c"]),
    ).toBe("v1.3.0");
    expect(nextVersion("v1.2.3", ["[HOTFIX] a", "[BUILD] b"])).toBe("v1.2.4");
    expect(nextVersion("v1.2.3", ["[ENHANCEMENT] a"])).toBe("v1.3.0");
    expect(highestBump(["[DOCS] a", "[BUILD] b", "[ENHANCEMENT] c"])).toBe(
      "minor",
    );
    expect(highestBump(["[DOCS] a", "[HOTFIX] b"])).toBe("patch");
    expect(BUMPS).toEqual({
      FEATURE: "minor",
      ENHANCEMENT: "minor",
      BUGFIX: "patch",
      HOTFIX: "patch",
      BUILD: "patch",
      DOCS: "none",
    });
  });

  test("[REQ-HAR-012] a subject without a valid [TYPE] prefix is skipped", () => {
    expect(changeType("[FEATURE] x")).toBe("FEATURE");
    for (const subject of [
      "feat: x",
      "[feature] x",
      "[FEATURE]x",
      "[FEATURE] ",
      "[CHORE] x",
      " [FEATURE] x",
    ]) {
      expect(changeType(subject)).toBeNull();
    }
    expect(nextVersion("v0.1.0", ["Merge branch x", "[FEATURE]no space"])).toBe(
      "none",
    );
    expect(nextVersion("not-a-tag", ["[FEATURE] x"])).toBe(FIRST_RELEASE);
  });

  test("[REQ-HAR-012] the highest vX.Y.Z tag is picked and other tags are ignored", () => {
    expect(
      latestTag([
        "v0.9.0",
        "v0.10.0",
        " v0.2.5 ",
        "v1.0",
        "release",
        "v0.10.0-rc.1",
        "",
      ]),
    ).toBe("v0.10.0");
    expect(latestTag(["v1.0.1", "v1.0.0", "v1.0.1"])).toBe("v1.0.1");
    expect(latestTag([])).toBeNull();
  });

  test("[REQ-HAR-012] history reads merged release tags and first-parent subjects after the tag, or from the root", () => {
    const tagged = fakeGit("v0.1.0\nv0.2.0\n", "[FEATURE] a\n[DOCS] b\n\n");
    expect(readHistory(tagged.git, "abc")).toEqual({
      tag: "v0.2.0",
      subjects: ["[FEATURE] a", "[DOCS] b"],
    });
    expect(tagged.calls).toEqual([
      ["tag", "--merged", "abc", "--list", "v*"],
      ["log", "--first-parent", "--format=%s", "v0.2.0..abc", "--"],
    ]);
    const untagged = fakeGit("", "[DOCS] b\n");
    expect(readHistory(untagged.git, "HEAD")).toEqual({
      tag: null,
      subjects: ["[DOCS] b"],
    });
    expect(untagged.calls[1]).toEqual([
      "log",
      "--first-parent",
      "--format=%s",
      "HEAD",
      "--",
    ]);
  });

  test("[REQ-HAR-012] --to defaults to HEAD and rejects other arguments", () => {
    expect(parseArgs([])).toBe("HEAD");
    expect(parseArgs(["--to", "abc123"])).toBe("abc123");
    const usage = { error: "usage: release:next-version [--to <commit>]" };
    expect(parseArgs(["--to"])).toEqual(usage);
    expect(parseArgs(["--to", ""])).toEqual(usage);
    expect(parseArgs(["--from", "x"])).toEqual(usage);
  });

  test("[REQ-HAR-012] the command line prints vX.Y.Z or none, and reports usage and git errors", () => {
    const ok = captureOutput(() =>
      main(["--to", "abc"], fakeGit("", "[FEATURE] a\n").git),
    );
    expect(ok).toEqual({ result: 0, stdout: "v0.1.0\n", stderr: "" });
    const none = captureOutput(() =>
      main([], fakeGit("v0.1.0\n", "[DOCS] a\n").git),
    );
    expect(none.stdout).toBe("none\n");
    const usage = captureOutput(() => main(["--bad"], fakeGit("", "").git));
    expect(usage.result).toBe(1);
    expect(usage.stderr).toBe(
      "release:next-version: usage: release:next-version [--to <commit>]\n",
    );
    const failing: Git = () => {
      throw new Error("fatal: bad revision\n");
    };
    const broken = captureOutput(() => main(["--to", "nope"], failing));
    expect(broken.result).toBe(1);
    expect(broken.stderr).toBe(
      "release:next-version: nope: fatal: bad revision\n",
    );
    const thrown: Git = () => {
      throw "plain";
    };
    expect(captureOutput(() => main([], thrown)).stderr).toBe(
      "release:next-version: HEAD: plain\n",
    );
  });

  test("[REQ-HAR-012] a real repository gives v0.1.0 for a first feature, none for docs after a tag, and a patch after a bugfix", () => {
    const repo = gitRepo();
    const git = gitIn(repo.dir);
    repo.commit("docs: draft spec");
    expect(captureOutput(() => main([], git)).stdout).toBe("none\n");
    repo.commit("[FEATURE] Harness and CI");
    expect(captureOutput(() => main(["--to", "HEAD"], git)).stdout).toBe(
      "v0.1.0\n",
    );
    repo.tag("v0.1.0");
    repo.commit("[DOCS] Notes");
    expect(captureOutput(() => main([], git)).stdout).toBe("none\n");
    repo.commit("[BUGFIX] Fix");
    expect(captureOutput(() => main([], git)).stdout).toBe("v0.1.1\n");
  });
});
