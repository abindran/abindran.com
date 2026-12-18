import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  OUTPUT_FILES,
  buildOutputs,
  buildTheme,
  customPropertyName,
  generate,
  main,
  parseArgs,
  parseTokens,
  renderBridge,
  renderCss,
  renderDeclaration,
  toKebabCase,
} from "../../scripts/tokens/generate.ts";
import { ROOT, captureOutput, useTempDirs } from "../helpers.ts";

const EMPTY = {
  color: {},
  fontFamily: {},
  spacing: {},
  radius: {},
  breakpoint: {},
  zIndex: {},
};

function source(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({ ...EMPTY, ...overrides });
}

function errorsOf(text: string): string[] {
  return parseTokens(text).errors;
}

const tempDir = useTempDirs();

describe("token codegen", () => {
  test("[REQ-HAR-002] six empty groups give exactly :root {} and a bridge with six empty keys", () => {
    const { files, errors } = buildOutputs(source());
    expect(errors).toEqual([]);
    expect(files.get("tokens.css")).toBe(":root {\n}\n");
    expect(files.get("tailwind-theme.js")).toBe(
      `export const theme = ${JSON.stringify(
        {
          colors: {},
          fontFamily: {},
          spacing: {},
          borderRadius: {},
          screens: {},
          zIndex: {},
        },
        null,
        2,
      )};\n`,
    );
    expect(files.get("tailwind-theme.d.ts")).toBe(renderDeclaration());
    expect([...files.keys()]).toEqual([...OUTPUT_FILES]);
  });

  test("[REQ-HAR-002] the committed generated files match the empty tokens.json", () => {
    const { files } = buildOutputs(
      readFileSync(join(ROOT, "SDD/design/tokens/tokens.json"), "utf8"),
    );
    for (const [file, content] of files) {
      expect(
        readFileSync(
          join(ROOT, "packages/design-tokens/generated", file),
          "utf8",
        ),
      ).toBe(content);
    }
  });

  test("[REQ-HAR-002] two runs with the same input write the same bytes", () => {
    const dir = tempDir();
    const input = join(dir, "tokens.json");
    writeFileSync(input, source({ spacing: { sm: "fixture-a" } }));
    const read = (outDir: string): string[] =>
      OUTPUT_FILES.map((file) => readFileSync(join(outDir, file), "utf8"));
    expect(generate({ input, outDir: join(dir, "one"), check: false })).toEqual(
      [],
    );
    expect(generate({ input, outDir: join(dir, "two"), check: false })).toEqual(
      [],
    );
    expect(read(join(dir, "one"))).toEqual(read(join(dir, "two")));
    expect(generate({ input, outDir: join(dir, "one"), check: false })).toEqual(
      [],
    );
    expect(read(join(dir, "one"))).toEqual(read(join(dir, "two")));
  });

  test("[REQ-HAR-002] a token file that omits zIndex fails", () => {
    const rest = Object.fromEntries(
      Object.entries(EMPTY).filter(([key]) => key !== "zIndex"),
    );
    expect(errorsOf(JSON.stringify(rest))).toEqual([
      "zIndex: required key is missing",
    ]);
    const dir = tempDir();
    const input = join(dir, "tokens.json");
    writeFileSync(input, JSON.stringify(rest));
    expect(generate({ input, outDir: dir, check: false })).toEqual([
      `tokens:generate: ${input}: zIndex: required key is missing`,
    ]);
  });

  test("[REQ-HAR-002] each failure condition fails with its reason", () => {
    expect(errorsOf("{")).toEqual(["input is not valid JSON"]);
    expect(errorsOf("[]")).toEqual(["root is not an object"]);
    expect(errorsOf("null")).toEqual(["root is not an object"]);
    expect(errorsOf(source({ shadow: {} }))).toEqual([
      "shadow: unknown top-level key",
    ]);
    expect(errorsOf(source({ color: "x" }))).toEqual([
      "color: group value is not an object",
    ]);
    expect(errorsOf(source({ color: [] }))).toEqual([
      "color: group value is not an object",
    ]);
    expect(errorsOf(source({ spacing: { sm: 4 } }))).toEqual([
      "spacing.sm: value must be an object or a non-empty string",
    ]);
    expect(errorsOf(source({ spacing: { sm: "" } }))).toEqual([
      "spacing.sm: value must be an object or a non-empty string",
    ]);
    expect(errorsOf(source({ spacing: { sm: ["a"] } }))).toEqual([
      "spacing.sm: value must be an object or a non-empty string",
    ]);
    for (const leaf of ["a;b", "a{b", "a}b", "a\nb", "a\rb"]) {
      expect(errorsOf(source({ radius: { sm: leaf } }))).toEqual([
        'radius.sm: value contains ";", "{", "}", or a line break',
      ]);
    }
    for (const key of ["a_b", "-a", "a-", "a--b", "a b"]) {
      expect(errorsOf(source({ zIndex: { [key]: "fixture" } }))).toEqual([
        `zIndex.${key}: key segment "${key}" is not valid`,
      ]);
    }
    expect(
      errorsOf(source({ color: { a: { b: "one" }, "a-b": "two" } })),
    ).toEqual([
      "color: two token paths produce the custom property --color-a-b",
    ]);
  });

  test("[REQ-HAR-002] a missing input file fails", () => {
    const dir = tempDir();
    const input = join(dir, "missing.json");
    expect(generate({ input, outDir: dir, check: false })).toEqual([
      `tokens:generate: ${input}: input file is missing`,
    ]);
    expect(generate({ input, outDir: dir, check: true })).toEqual([
      `tokens:check: ${input}: input file is missing`,
    ]);
  });

  test("[REQ-HAR-002] an empty object nested inside a group gives no token", () => {
    const parsed = parseTokens(source({ color: { brand: {} }, spacing: {} }));
    expect(parsed).toEqual({ tokens: [], errors: [] });
    expect(renderCss(parsed.tokens)).toBe(":root {\n}\n");
  });

  test("[REQ-HAR-002] tokens are named in kebab-case, ordered by group then code point, and bridged with var() except breakpoints", () => {
    const { tokens, errors } = parseTokens(
      source({
        zIndex: { modal: "z-fixture" },
        color: {
          textMuted: "c-fixture-2",
          brand: { primaryDark: "c-fixture-1" },
        },
        breakpoint: { md: "bp-fixture" },
        fontFamily: { body: "f-fixture" },
        radius: { sm: "r-fixture" },
        spacing: { b2: "s-fixture-2", b10: "s-fixture-1" },
      }),
    );
    expect(errors).toEqual([]);
    expect(tokens.map(customPropertyName)).toEqual([
      "--color-brand-primary-dark",
      "--color-text-muted",
      "--font-family-body",
      "--spacing-b10",
      "--spacing-b2",
      "--radius-sm",
      "--breakpoint-md",
      "--z-index-modal",
    ]);
    expect(renderCss(tokens)).toContain("  --color-text-muted: c-fixture-2;\n");
    const theme = buildTheme(tokens);
    expect(Object.keys(theme)).toEqual([
      "colors",
      "fontFamily",
      "spacing",
      "borderRadius",
      "screens",
      "zIndex",
    ]);
    expect(theme["colors"]).toEqual({
      "brand-primary-dark": "var(--color-brand-primary-dark)",
      "text-muted": "var(--color-text-muted)",
    });
    expect(theme["screens"]).toEqual({ md: "bp-fixture" });
    expect(theme["zIndex"]).toEqual({ modal: "var(--z-index-modal)" });
    expect(renderBridge(tokens)).toMatch(/^export const theme = \{\n/);
  });

  test("[REQ-HAR-002] camelCase segments convert to kebab-case", () => {
    expect(toKebabCase("brandPrimary")).toBe("brand-primary");
    expect(toKebabCase("HTMLColor")).toBe("html-color");
    expect(toKebabCase("x2Large")).toBe("x2-large");
    expect(toKebabCase("plain")).toBe("plain");
  });

  test("[REQ-HAR-002] the declaration types the six bridge keys with TSDoc", () => {
    const declaration = renderDeclaration();
    expect(declaration.startsWith("/**\n")).toBe(true);
    for (const key of [
      "colors",
      "fontFamily",
      "spacing",
      "borderRadius",
      "screens",
      "zIndex",
    ]) {
      expect(declaration).toContain(
        `  readonly ${key}: Readonly<Record<string, string>>;\n`,
      );
    }
  });

  test("[REQ-HAR-002] arguments default to the design source and the generated folder", () => {
    expect(parseArgs([])).toEqual({
      input: "SDD/design/tokens/tokens.json",
      outDir: "packages/design-tokens/generated",
      check: false,
    });
    expect(
      parseArgs(["--input", "a.json", "--out-dir", "out", "--check"]),
    ).toEqual({ input: "a.json", outDir: "out", check: true });
    expect(parseArgs(["--input"])).toEqual({
      error: "unknown or incomplete argument --input",
    });
    expect(parseArgs(["--bogus", "x"])).toEqual({
      error: "unknown or incomplete argument --bogus",
    });
  });

  test("[REQ-HAR-002] the command line writes the outputs, and reports bad arguments and invalid input on stderr", () => {
    const dir = tempDir();
    const input = join(dir, "tokens.json");
    writeFileSync(input, source());
    const ok = captureOutput(() =>
      main(["--input", input, "--out-dir", join(dir, "out")]),
    );
    expect(ok.result).toBe(0);
    expect(ok.stderr).toBe("");
    expect(readFileSync(join(dir, "out", "tokens.css"), "utf8")).toBe(
      ":root {\n}\n",
    );
    const bad = captureOutput(() => main(["--nope"]));
    expect(bad.result).toBe(1);
    expect(bad.stderr).toBe(
      "tokens:generate: unknown or incomplete argument --nope\n",
    );
    writeFileSync(input, "[]");
    const invalid = captureOutput(() =>
      main(["--input", input, "--out-dir", join(dir, "out")]),
    );
    expect(invalid.result).toBe(1);
    expect(invalid.stderr).toBe(
      `tokens:generate: ${input}: root is not an object\n`,
    );
  });

  test("[REQ-HAR-002] every import in scripts/tokens is a node: built-in or a relative path inside scripts/tokens", () => {
    const dir = join(ROOT, "scripts/tokens");
    for (const file of readdirSync(dir)) {
      const text = readFileSync(join(dir, file), "utf8");
      const specifiers = [
        ...text.matchAll(
          /(?:^|\s)(?:import|export)[^"']*?from\s+["']([^"']+)["']/g,
        ),
        ...text.matchAll(/import\(\s*["']([^"']+)["']\s*\)/g),
        ...text.matchAll(/^import\s+["']([^"']+)["']/gm),
      ].map((match) => match[1] ?? "");
      expect(specifiers.length).toBeGreaterThan(0);
      for (const specifier of specifiers) {
        expect(
          specifier.startsWith("node:") ||
            (specifier.startsWith("./") && !specifier.includes("..")),
        ).toBe(true);
      }
    }
  });
});
