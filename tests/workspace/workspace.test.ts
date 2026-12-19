import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  ROOT,
  readRepoFile,
  readRepoJson,
  run,
  useTempDirs,
} from "../helpers.ts";

interface Manifest {
  readonly name?: string;
  readonly private?: boolean;
  readonly type?: string;
  readonly packageManager?: string;
  readonly engines?: Readonly<Record<string, string>>;
  readonly dependencies?: Readonly<Record<string, string>>;
  readonly devDependencies?: Readonly<Record<string, string>>;
  readonly peerDependencies?: Readonly<Record<string, string>>;
  readonly optionalDependencies?: Readonly<Record<string, string>>;
}

const MANIFESTS = [
  "package.json",
  "apps/main/package.json",
  "apps/blog/package.json",
  "packages/design-tokens/package.json",
  "packages/profile/package.json",
];

const EXACT_VERSION =
  /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

function versionProblems(
  manifest: Manifest,
  workspacePackages: ReadonlySet<string>,
): string[] {
  const problems: string[] = [];
  for (const field of [
    "dependencies",
    "devDependencies",
    "peerDependencies",
    "optionalDependencies",
  ] as const) {
    for (const [name, spec] of Object.entries(manifest[field] ?? {})) {
      if (spec === "workspace:*") {
        if (!workspacePackages.has(name)) {
          problems.push(`${name}: workspace:* names no workspace package`);
        }
      } else if (!EXACT_VERSION.test(spec)) {
        problems.push(`${name}: ${spec} is not an exact version`);
      }
    }
  }
  return problems;
}

function workspacePackageNames(): Set<string> {
  return new Set(
    MANIFESTS.slice(1).map((path) => readRepoJson<Manifest>(path).name ?? ""),
  );
}

describe("workspace", () => {
  test("[REQ-HAR-001] pnpm-workspace.yaml lists exactly apps/* and packages/* with onlyBuiltDependencies as the only other key", () => {
    const text = readRepoFile("pnpm-workspace.yaml");
    const topKeys = text
      .split("\n")
      .filter((line) => /^[A-Za-z]/.test(line))
      .map((line) => line.split(":")[0]);
    expect(topKeys).toEqual(["packages", "onlyBuiltDependencies"]);
    const packagesBlock = /^packages:\n((?: {2}- .+\n)+)/m.exec(text)?.[1];
    expect(
      packagesBlock
        ?.trimEnd()
        .split("\n")
        .map((line) => line.trim()),
    ).toEqual(["- apps/*", "- packages/*"]);
  });

  test("[REQ-HAR-001] apps/main and apps/blog exist with their package.json", () => {
    for (const app of ["main", "blog"]) {
      expect(existsSync(join(ROOT, "apps", app))).toBe(true);
      const manifest = readRepoJson<Manifest>(`apps/${app}/package.json`);
      expect(manifest.name).toBe(`@abindran/${app}`);
      expect(manifest.dependencies?.["@abindran/design-tokens"]).toBe(
        "workspace:*",
      );
      expect(manifest.dependencies?.["astro"]).toMatch(/^5\.\d+\.\d+$/);
    }
    expect(
      readRepoJson<Manifest>("apps/blog/package.json").dependencies?.[
        "@astrojs/cloudflare"
      ],
    ).toMatch(EXACT_VERSION);
  });

  test("[REQ-HAR-001] every dependency in every package.json is an exact version or workspace:* on a workspace package", () => {
    const workspace = workspacePackageNames();
    for (const path of MANIFESTS) {
      expect(versionProblems(readRepoJson<Manifest>(path), workspace)).toEqual(
        [],
      );
    }
  });

  test("[REQ-HAR-001] the exact-version rule rejects ^, ~, workspace:^, and workspace:* on a package outside the workspace", () => {
    const workspace = new Set(["@abindran/design-tokens"]);
    expect(
      versionProblems(
        {
          dependencies: {
            caret: "^1.2.3",
            tilde: "~1.2.3",
            "@abindran/design-tokens": "workspace:^",
            outside: "workspace:*",
          },
          devDependencies: { range: ">=1.0.0", exact: "1.2.3" },
        },
        workspace,
      ),
    ).toEqual([
      "caret: ^1.2.3 is not an exact version",
      "tilde: ~1.2.3 is not an exact version",
      "@abindran/design-tokens: workspace:^ is not an exact version",
      "outside: workspace:* names no workspace package",
      "range: >=1.0.0 is not an exact version",
    ]);
    expect(
      versionProblems(
        { dependencies: { "@abindran/design-tokens": "workspace:*" } },
        workspace,
      ),
    ).toEqual([]);
  });

  test("[REQ-HAR-001] root package.json is private, an ES module, pins pnpm 10 exactly, and restricts Node to 22.18.0 or later", () => {
    const root = readRepoJson<Manifest>("package.json");
    expect(root.private).toBe(true);
    expect(root.type).toBe("module");
    expect(root.packageManager).toMatch(/^pnpm@10\.\d+\.\d+$/);
    expect(root.engines?.["node"]).toMatch(/^>=22\.18\.0/);
  });

  test("[REQ-HAR-001] .nvmrc holds 22 and .npmrc sets save-exact and engine-strict", () => {
    expect(readRepoFile(".nvmrc")).toBe("22\n");
    const npmrc = readRepoFile(".npmrc").split("\n");
    expect(npmrc).toContain("save-exact=true");
    expect(npmrc).toContain("engine-strict=true");
  });

  test("[REQ-HAR-001] the lockfile is committed and .gitignore lists the build and report folders", () => {
    expect(existsSync(join(ROOT, "pnpm-lock.yaml"))).toBe(true);
    const ignored = readRepoFile(".gitignore").split("\n");
    for (const entry of [
      "node_modules/",
      "apps/*/dist/",
      "apps/*/.astro/",
      "apps/*/.wrangler/",
      "coverage/",
      "test-results/",
      "playwright-report/",
    ]) {
      expect(ignored).toContain(entry);
    }
  });

  const tempDir = useTempDirs();

  test(
    "[REQ-HAR-001] pnpm install --frozen-lockfile fails in a temp copy whose manifest no longer matches the lockfile",
    { timeout: 120_000 },
    () => {
      const dir = tempDir();
      for (const file of [
        "pnpm-workspace.yaml",
        "pnpm-lock.yaml",
        ".npmrc",
        ...MANIFESTS,
      ]) {
        mkdirSync(dirname(join(dir, file)), { recursive: true });
        copyFileSync(join(ROOT, file), join(dir, file));
      }
      const manifestPath = join(dir, "apps/main/package.json");
      const manifest = readRepoJson<Manifest>("apps/main/package.json");
      writeFileSync(
        manifestPath,
        `${JSON.stringify(
          {
            ...manifest,
            dependencies: { ...manifest.dependencies, "left-pad": "1.3.0" },
          },
          null,
          2,
        )}\n`,
      );
      const result = run(
        "pnpm",
        ["install", "--frozen-lockfile", "--ignore-scripts", "--offline"],
        { cwd: dir, env: { CI: "true" } },
      );
      expect(result.status).not.toBe(0);
      expect(`${result.stdout}${result.stderr}`).toContain(
        "ERR_PNPM_OUTDATED_LOCKFILE",
      );
    },
  );
});
