import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import stylelint from "stylelint";
import type { Config, LinterResult } from "stylelint";
import { describe, expect, test } from "vitest";
import plugin, {
  DEFAULT_TOKENS_FILE,
  checkDeclaration,
  declaredCustomProperties,
  groupFor,
  messages,
  ruleName,
  varReferences,
} from "../../scripts/stylelint/generated-custom-property.ts";
import {
  ROOT,
  bin,
  importRepoModule,
  readRepoJson,
  run,
  useTempDirs,
} from "../helpers.ts";

const FIXTURE_TOKENS = join(ROOT, "tests/fixtures/styles/tokens.css");

const repoConfig = (
  await importRepoModule<{ default: Config }>("stylelint.config.mjs")
).default;

function configWith(options: Record<string, unknown> | null): Config {
  return {
    ...repoConfig,
    plugins: ["stylelint-declaration-strict-value", plugin],
    rules: {
      ...repoConfig.rules,
      [ruleName]:
        options === null
          ? [true, { severity: "error" }]
          : [true, { severity: "error", ...options }],
    },
  };
}

async function lintCss(
  code: string,
  options: Record<string, unknown> | null = { tokensFile: FIXTURE_TOKENS },
  codeFilename = join(ROOT, "apps/main/src/styles/fixture.css"),
): Promise<LinterResult> {
  return stylelint.lint({
    code,
    codeFilename,
    config: configWith(options),
    configBasedir: ROOT,
  });
}

async function rulesHit(code: string): Promise<string[]> {
  const result = await lintCss(code);
  return (result.results[0]?.warnings ?? []).map((warning) => warning.rule);
}

const STRICT = "scale-unlimited/declaration-strict-value";

describe("stylelint", () => {
  test("[REQ-HAR-003] the repository config loads both plugins with the spec's rules and ignores", () => {
    expect(repoConfig.plugins).toEqual([
      "stylelint-declaration-strict-value",
      "./scripts/stylelint/generated-custom-property.ts",
    ]);
    expect(repoConfig.ignoreFiles).toEqual([
      "packages/design-tokens/generated/**",
      "**/dist/**",
    ]);
    const strict = repoConfig.rules?.[STRICT] as [
      unknown,
      Record<string, unknown>,
    ];
    expect(strict[1]).toMatchObject({
      severity: "error",
      disableFix: true,
      expandShorthand: true,
      ignoreVariables: true,
      ignoreFunctions: false,
    });
  });

  test("[REQ-HAR-003] the repository config file loads its .ts plugin by path", async () => {
    const result = await stylelint.lint({
      code: "a { color: red; }",
      codeFilename: join(ROOT, "apps/main/src/styles/fixture.css"),
      configFile: join(ROOT, "stylelint.config.mjs"),
    });
    expect(result.errored).toBe(true);
    expect(result.results[0]?.warnings.map((warning) => warning.rule)).toEqual([
      STRICT,
    ]);
  });

  test("[REQ-HAR-003] a literal color, background-color, font-family, or z-index fails", async () => {
    for (const declaration of [
      "color: red",
      "color: #000",
      "background-color: blue",
      "font-family: serif",
      "z-index: 10",
    ]) {
      expect(await rulesHit(`a { ${declaration}; }`)).toContain(STRICT);
    }
  });

  test("[REQ-HAR-003] rgb() and calc() values fail", async () => {
    expect(await rulesHit("a { color: rgb(0 0 0); }")).toContain(STRICT);
    expect(await rulesHit("a { padding: calc(1px + 2px); }")).toContain(STRICT);
  });

  test("[REQ-HAR-003] padding 16px and a border-radius literal fail", async () => {
    expect(await rulesHit("a { padding: 16px; }")).toContain(STRICT);
    expect(await rulesHit("a { margin-top: 4px; }")).toContain(STRICT);
    expect(await rulesHit("a { gap: 1rem; }")).toContain(STRICT);
    expect(await rulesHit("a { border-radius: 4px; }")).toContain(STRICT);
    expect(await rulesHit("a { border-top-left-radius: 4px; }")).toContain(
      STRICT,
    );
  });

  test("[REQ-HAR-003] allowed keywords pass", async () => {
    for (const declaration of [
      "color: inherit",
      "color: currentColor",
      "background-color: transparent",
      "font-family: unset",
      "z-index: auto",
      "padding: 0",
      "margin: auto",
      "border-radius: 0",
    ]) {
      const result = await lintCss(`a { ${declaration}; }`);
      expect(result.results[0]?.warnings).toEqual([]);
    }
  });

  test("[REQ-HAR-003] a generated var() passes with a fixture tokensFile that declares it", async () => {
    const result = await lintCss(
      [
        "a {",
        "  color: var(--color-fixture);",
        "  font-family: var(--font-family-fixture);",
        "  padding: var(--spacing-fixture);",
        "  border-radius: var(--radius-fixture);",
        "  z-index: var(--z-index-fixture);",
        "}",
      ].join("\n"),
    );
    expect(result.errored).toBe(false);
    expect(result.results[0]?.warnings).toEqual([]);
  });

  test("[REQ-HAR-003] an unknown var(), a wrong-group var(), and a var() with a fallback fail", async () => {
    const unknown = await lintCss("a { color: var(--color-missing); }");
    expect(unknown.results[0]?.warnings.map((w) => w.text)).toEqual([
      `${messages.unknown("--color-missing", "--color-")}`,
    ]);
    const wrongGroup = await lintCss("a { color: var(--spacing-fixture); }");
    expect(wrongGroup.results[0]?.warnings.map((w) => w.rule)).toEqual([
      ruleName,
    ]);
    const fallback = await lintCss("a { color: var(--color-fixture, black); }");
    expect(fallback.results[0]?.warnings.map((w) => w.text)).toEqual([
      messages.fallback("--color-fixture"),
    ]);
  });

  test("[REQ-HAR-003] with the default empty generated file, any var() in a checked property fails", async () => {
    expect(DEFAULT_TOKENS_FILE).toBe(
      "packages/design-tokens/generated/tokens.css",
    );
    const result = await lintCss("a { color: var(--color-fixture); }", null);
    expect(result.results[0]?.warnings.map((w) => w.rule)).toEqual([ruleName]);
  });

  test("[REQ-HAR-003] a width media query fails", async () => {
    expect(
      await rulesHit("@media (min-width: 640px) { a { display: block; } }"),
    ).toEqual(["media-feature-name-disallowed-list"]);
    expect(
      await rulesHit(
        "@media (max-device-width: 640px) { a { display: block; } }",
      ),
    ).toEqual(["media-feature-name-disallowed-list"]);
  });

  test("[REQ-HAR-003] declaring each generated prefix outside the generated file fails", async () => {
    for (const prefix of [
      "--color-",
      "--font-family-",
      "--spacing-",
      "--radius-",
      "--breakpoint-",
      "--z-index-",
    ]) {
      const result = await lintCss(`:root { ${prefix}x: fixture; }`);
      expect(result.results[0]?.warnings.map((w) => w.text)).toEqual([
        messages.declared(`${prefix}x`),
      ]);
    }
    const other = await lintCss(":root { --local-x: fixture; }");
    expect(other.results[0]?.warnings).toEqual([]);
  });

  test("[REQ-HAR-003] a var(--color-x) usage is not reported as a declaration", async () => {
    const result = await lintCss("a { color: var(--color-x); }");
    const texts = result.results[0]?.warnings.map((w) => w.text) ?? [];
    expect(texts).not.toContain(messages.declared("color"));
    expect(texts.some((text) => text.includes("declared outside"))).toBe(false);
  });

  test("[REQ-HAR-003] the generated file is ignored", async () => {
    const result = await lintCss(
      ":root { --color-x: red; }",
      { tokensFile: FIXTURE_TOKENS },
      join(ROOT, "packages/design-tokens/generated/tokens.css"),
    );
    expect(result.results[0]?.ignored).toBe(true);
    expect(result.errored).toBe(false);
  });

  test("[REQ-HAR-003] invalid plugin options are reported and the rule does not run", async () => {
    const result = await stylelint.lint({
      code: ":root { --color-x: fixture; }",
      codeFilename: join(ROOT, "apps/main/src/styles/fixture.css"),
      config: {
        plugins: [plugin],
        rules: { [ruleName]: [true, { tokensFile: 3 }] },
      },
    });
    expect(result.results[0]?.invalidOptionWarnings.length).toBeGreaterThan(0);
    expect(result.results[0]?.warnings).toEqual([]);
  });

  test("[REQ-HAR-003] a missing tokensFile declares nothing", async () => {
    const result = await lintCss("a { color: var(--color-fixture); }", {
      tokensFile: join(ROOT, "tests/fixtures/styles/missing.css"),
    });
    expect(result.results[0]?.warnings.map((w) => w.rule)).toEqual([ruleName]);
  });

  test("[REQ-HAR-003] helper functions read declarations, var() references, and property groups", () => {
    expect([
      ...declaredCustomProperties(":root{--color-a: x;--spacing-b :y}"),
    ]).toEqual(["--color-a", "--spacing-b"]);
    expect(varReferences("var(--a) VAR( --b , 1px) var(--c)")).toEqual([
      { name: "--a", hasFallback: false },
      { name: "--b", hasFallback: true },
      { name: "--c", hasFallback: false },
    ]);
    expect(groupFor("COLOR")?.prefix).toBe("--color-");
    expect(groupFor("scroll-padding-top")?.prefix).toBe("--spacing-");
    expect(groupFor("border-radius")?.prefix).toBe("--radius-");
    expect(groupFor("display")).toBeUndefined();
    expect(checkDeclaration("display", "var(--color-a)", new Set())).toEqual(
      [],
    );
    expect(
      checkDeclaration("--z-index-top", "fixture", new Set(["--z-index-top"])),
    ).toEqual([messages.declared("--z-index-top")]);
  });

  const tempDir = useTempDirs();

  test(
    "[REQ-HAR-003] lint:styles with no CSS files exits 0",
    { timeout: 60_000 },
    () => {
      const script =
        readRepoJson<{ scripts: Record<string, string> }>("package.json")
          .scripts["lint:styles"] ?? "";
      expect(script).toBe(
        'stylelint "apps/*/src/**/*.css" "packages/*/src/**/*.css" --max-warnings 0 --allow-empty-input',
      );
      const dir = tempDir();
      mkdirSync(join(dir, "apps/main/src"), { recursive: true });
      writeFileSync(join(dir, "apps/main/src/page.astro"), "<main></main>\n");
      const args = [
        "apps/*/src/**/*.css",
        "packages/*/src/**/*.css",
        "--max-warnings",
        "0",
        "--allow-empty-input",
        "--config",
        join(ROOT, "stylelint.config.mjs"),
        "--config-basedir",
        ROOT,
      ];
      const empty = run(bin("stylelint"), args, { cwd: dir });
      expect(empty.status).toBe(0);
      writeFileSync(join(dir, "apps/main/src/x.css"), "a { color: red; }\n");
      expect(run(bin("stylelint"), args, { cwd: dir }).status).not.toBe(0);
    },
  );
});
