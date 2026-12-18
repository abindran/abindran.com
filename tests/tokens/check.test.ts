import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { generate, main } from "../../scripts/tokens/generate.ts";
import { captureOutput, useTempDirs } from "../helpers.ts";

const EMPTY = JSON.stringify({
  color: {},
  fontFamily: {},
  spacing: {},
  radius: {},
  breakpoint: {},
  zIndex: {},
});

const tempDir = useTempDirs();

function prepare(): { readonly input: string; readonly outDir: string } {
  const dir = tempDir();
  const input = join(dir, "tokens.json");
  const outDir = join(dir, "generated");
  writeFileSync(input, EMPTY);
  expect(generate({ input, outDir, check: false })).toEqual([]);
  return { input, outDir };
}

describe("tokens:check", () => {
  test("[REQ-HAR-002] --check passes when the files on disk match", () => {
    const { input, outDir } = prepare();
    expect(generate({ input, outDir, check: true })).toEqual([]);
    const cli = captureOutput(() =>
      main(["--check", "--input", input, "--out-dir", outDir]),
    );
    expect(cli.result).toBe(0);
    expect(cli.stderr).toBe("");
  });

  test("[REQ-HAR-002] --check fails on drift, names each differing file, and writes nothing", () => {
    const { input, outDir } = prepare();
    const css = join(outDir, "tokens.css");
    writeFileSync(css, ":root {\n  --color-x: y;\n}\n");
    const before = readdirSync(outDir).map((file) =>
      readFileSync(join(outDir, file), "utf8"),
    );
    expect(generate({ input, outDir, check: true })).toEqual([
      `tokens:check: ${css}: differs from the output of tokens:generate`,
    ]);
    expect(
      readdirSync(outDir).map((file) =>
        readFileSync(join(outDir, file), "utf8"),
      ),
    ).toEqual(before);
    const cli = captureOutput(() =>
      main(["--check", "--input", input, "--out-dir", outDir]),
    );
    expect(cli.result).toBe(1);
    expect(cli.stderr).toBe(
      `tokens:check: ${css}: differs from the output of tokens:generate\n`,
    );
  });

  test("[REQ-HAR-002] --check fails when a generated file is missing", () => {
    const dir = tempDir();
    const input = join(dir, "tokens.json");
    writeFileSync(input, EMPTY);
    const outDir = join(dir, "absent");
    expect(generate({ input, outDir, check: true })).toEqual(
      ["tokens.css", "tailwind-theme.js", "tailwind-theme.d.ts"].map(
        (file) =>
          `tokens:check: ${join(outDir, file)}: differs from the output of tokens:generate`,
      ),
    );
  });

  test("[REQ-HAR-002] --check passes on the repository's committed generated files", () => {
    const cli = captureOutput(() => main(["--check"]));
    expect(cli.result).toBe(0);
  });
});
