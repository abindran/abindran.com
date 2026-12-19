import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { bin, readRepoJson, run, useTempDirs } from "../helpers.ts";

interface TsConfig {
  readonly extends?: string;
  readonly compilerOptions?: Readonly<Record<string, unknown>>;
  readonly include?: readonly string[];
}

interface Manifest {
  readonly scripts?: Readonly<Record<string, string>>;
}

const scripts = readRepoJson<Manifest>("package.json").scripts ?? {};

describe("typecheck, lint, and build", () => {
  test("[REQ-HAR-007] root tsconfig.json sets the strict options and includes scripts, tests, automation, and root config files", () => {
    const config = readRepoJson<TsConfig>("tsconfig.json");
    expect(config.compilerOptions).toMatchObject({
      strict: true,
      noUncheckedIndexedAccess: true,
      exactOptionalPropertyTypes: true,
      noEmit: true,
      module: "NodeNext",
      moduleResolution: "NodeNext",
      target: "ES2023",
      allowImportingTsExtensions: true,
      erasableSyntaxOnly: true,
      verbatimModuleSyntax: true,
    });
    expect(config.include).toEqual(
      expect.arrayContaining(["scripts", "tests", "automation", "*.config.ts"]),
    );
  });

  test("[REQ-HAR-007] both apps extend astro/tsconfigs/strictest and typecheck with --minimumFailingSeverity warning", () => {
    for (const app of ["main", "blog"]) {
      expect(readRepoJson<TsConfig>(`apps/${app}/tsconfig.json`).extends).toBe(
        "astro/tsconfigs/strictest",
      );
    }
    expect(
      readRepoJson<Manifest>("apps/main/package.json").scripts?.["typecheck"],
    ).toBe("astro check --minimumFailingSeverity warning");
    expect(
      readRepoJson<Manifest>("apps/blog/package.json").scripts?.["typecheck"],
    ).toBe(
      "node --disable-warning=ExperimentalWarning ../../scripts/blog/view-manifest.ts && astro check --minimumFailingSeverity warning",
    );
    expect(scripts["typecheck"]).toBe(
      'node --disable-warning=ExperimentalWarning scripts/blog/view-manifest.ts && tsc -p tsconfig.json && pnpm -r --filter "./apps/*" run typecheck',
    );
  });

  test("[REQ-HAR-007] lint runs ESLint with --max-warnings 0 and build builds both apps", () => {
    expect(scripts["lint"]).toMatch(/^eslint .*--max-warnings 0\b/);
    expect(scripts["build"]).toBe('pnpm -r --filter "./apps/*" run build');
    expect(
      readRepoJson<Manifest>("apps/main/package.json").scripts?.["build"],
    ).toBe(
      "node --disable-warning=ExperimentalWarning ../../scripts/og/generate.ts && astro build",
    );
    expect(
      readRepoJson<Manifest>("apps/blog/package.json").scripts?.["build"],
    ).toBe(
      "node --disable-warning=ExperimentalWarning ../../scripts/blog/view-manifest.ts && node --disable-warning=ExperimentalWarning ../../scripts/og/generate.ts && astro build && pagefind --site dist",
    );
  });

  const tempDir = useTempDirs();

  test(
    "[REQ-HAR-007] tsc exits non-zero on a fixture with a type error and zero on a clean one",
    { timeout: 60_000 },
    () => {
      const dir = tempDir();
      const root = readRepoJson<TsConfig>("tsconfig.json");
      writeFileSync(
        join(dir, "tsconfig.json"),
        JSON.stringify({
          compilerOptions: { ...root.compilerOptions, types: [] },
          include: ["*.ts"],
        }),
      );
      writeFileSync(join(dir, "package.json"), '{ "type": "module" }\n');
      writeFileSync(join(dir, "value.ts"), "export const value: number = 1;\n");
      expect(
        run(bin("tsc"), ["-p", "tsconfig.json"], { cwd: dir }).status,
      ).toBe(0);
      writeFileSync(
        join(dir, "value.ts"),
        'export const value: number = "one";\n',
      );
      const failed = run(bin("tsc"), ["-p", "tsconfig.json"], { cwd: dir });
      expect(failed.status).not.toBe(0);
      expect(failed.stdout).toContain("TS2322");
    },
  );

  test(
    "[REQ-HAR-007] ESLint with --max-warnings 0 exits non-zero on a fixture with one warning",
    { timeout: 60_000 },
    () => {
      const dir = tempDir();
      writeFileSync(
        join(dir, "eslint.config.mjs"),
        'export default [{ rules: { "no-console": "warn" } }];\n',
      );
      writeFileSync(join(dir, "warn.js"), 'console.log("x");\n');
      const lenient = run(bin("eslint"), ["."], { cwd: dir });
      expect(lenient.status).toBe(0);
      expect(lenient.stdout).toContain("1 warning");
      const args = (scripts["lint"] ?? "").split(" ").slice(1);
      const strict = run(bin("eslint"), args, { cwd: dir });
      expect(strict.status).not.toBe(0);
      expect(strict.stdout).toContain("1 warning");
    },
  );
});
