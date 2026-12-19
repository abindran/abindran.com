import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { lint } from "@google/design.md/linter";
import { describe, expect, test } from "vitest";
import {
  DESIGN_FILE,
  TOKENS_FILE,
  checkDrift,
  compareDesign,
  main,
  sectionTokenLines,
} from "../../scripts/design/drift.ts";
import { parseTokens } from "../../scripts/tokens/generate.ts";
import { captureOutput, useTempDirs } from "../helpers.ts";

const EMPTY_GROUPS = {
  color: {},
  fontFamily: {},
  spacing: {},
  radius: {},
  breakpoint: {},
  zIndex: {},
};

function tokens(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({ ...EMPTY_GROUPS, ...overrides });
}

function designDoc(frontMatter: string[] = [], body: string[] = []): string {
  return [
    "---",
    "version: alpha",
    "name: fixture",
    ...frontMatter,
    "---",
    "",
    "# fixture",
    "",
    ...body,
    "",
  ].join("\n");
}

function drift(tokenSource: string, markdown: string): string[] {
  const parsed = parseTokens(tokenSource);
  expect(parsed.errors).toEqual([]);
  return compareDesign(
    parsed.tokens,
    lint(markdown, { filePath: "DESIGN.md" }).designSystem,
    markdown,
  );
}

const tempDir = useTempDirs();

describe("design:drift", () => {
  test("[REQ-HAR-008] empty fixture groups pass, and the committed DESIGN.md agrees with tokens.json", () => {
    expect(drift(tokens(), designDoc())).toEqual([]);
    expect(checkDrift(TOKENS_FILE, DESIGN_FILE)).toEqual([]);
    const cli = captureOutput(() => main([]));
    expect(cli.result).toBe(0);
    expect(cli.stderr).toBe("");
  });

  test("[REQ-HAR-008] a color token that DESIGN.md does not have fails and names that token", () => {
    expect(
      drift(tokens({ color: { primary: "#ABCDEF" } }), designDoc()),
    ).toEqual([
      'color: token "primary" is in tokens.json but not in DESIGN.md',
    ]);
  });

  test("[REQ-HAR-008] a value only in DESIGN.md fails", () => {
    expect(
      drift(
        tokens(),
        designDoc([
          "colors:",
          '  primary: "#abcdef"',
          "typography:",
          "  body:",
          "    fontFamily: Fixture Sans",
          "spacing:",
          "  sm: 4px",
          "rounded:",
          "  sm: 2px",
        ]),
      ),
    ).toEqual([
      'color: token "primary" is in DESIGN.md but not in tokens.json',
      'fontFamily: value "Fixture Sans" is in DESIGN.md but not in tokens.json',
      'spacing: token "sm" is in DESIGN.md but not in tokens.json',
      'radius: token "sm" is in DESIGN.md but not in tokens.json',
    ]);
  });

  test("[REQ-HAR-008] matching values pass, with colors compared case-insensitively", () => {
    expect(
      drift(
        tokens({
          color: { primary: "#ABCDEF" },
          fontFamily: { body: "Fixture Sans" },
          spacing: { sm: "4px" },
          radius: { sm: "2px" },
          breakpoint: { md: "100px" },
          zIndex: { top: "9" },
        }),
        designDoc(
          [
            "colors:",
            '  primary: "#abcdef"',
            "typography:",
            "  body:",
            "    fontFamily: Fixture Sans",
            "  caption:",
            "    fontWeight: 400",
            "spacing:",
            "  sm: 4px",
            "rounded:",
            "  sm: 2px",
          ],
          [
            "## Layout",
            "",
            "- `md`: `100px`",
            "",
            "## Elevation & Depth",
            "",
            "- `top`: `9`",
          ],
        ),
      ),
    ).toEqual([]);
  });

  test("[REQ-HAR-008] a differing value fails", () => {
    expect(
      drift(
        tokens({
          color: { primary: "#000001" },
          fontFamily: { body: "Other" },
          spacing: { sm: "8px" },
          radius: { sm: "3px" },
        }),
        designDoc([
          "colors:",
          '  primary: "#abcdef"',
          "typography:",
          "  body:",
          "    fontFamily: Fixture Sans",
          "spacing:",
          "  sm: 4px",
          "rounded:",
          "  sm: 2px",
        ]),
      ),
    ).toEqual([
      'color: token "primary" is "#000001" in tokens.json and "#abcdef" in DESIGN.md',
      'fontFamily: value "Other" is in tokens.json but not in DESIGN.md',
      'fontFamily: value "Fixture Sans" is in DESIGN.md but not in tokens.json',
      'spacing: token "sm" is "8px" in tokens.json and "4px" in DESIGN.md',
      'radius: token "sm" is "3px" in tokens.json and "2px" in DESIGN.md',
    ]);
  });

  test("[REQ-HAR-008] a section listed in omitted while its tokens.json group has values fails", () => {
    expect(
      drift(
        tokens({ spacing: { sm: "4px" } }),
        designDoc([
          "omitted:",
          "  - section: spacing",
          "    reason: fixture",
          "  - section: motion",
          "    reason: fixture",
        ]),
      ),
    ).toEqual([
      'spacing: token "sm" is in tokens.json but not in DESIGN.md',
      'spacing: DESIGN.md omits "spacing" but tokens.json has spacing values',
    ]);
  });

  test("[REQ-HAR-008] a breakpoint or z-index token line with no tokens.json match fails", () => {
    expect(
      drift(
        tokens(),
        designDoc(
          [],
          [
            "## Layout",
            "",
            "- `md`: `100px`",
            "",
            "## Elevation & Depth",
            "",
            "- `modal`: `50`",
          ],
        ),
      ),
    ).toEqual([
      'breakpoint: token "md" is in DESIGN.md but not in tokens.json',
      'zIndex: token "modal" is in DESIGN.md but not in tokens.json',
    ]);
  });

  test("[REQ-HAR-008] a tokens.json breakpoint or z-index with no token line fails, and a differing line value fails", () => {
    expect(
      drift(
        tokens({ breakpoint: { md: "100px" }, zIndex: { modal: "50" } }),
        designDoc([], ["## Elevation & Depth", "", "- `modal`: `60`"]),
      ),
    ).toEqual([
      'breakpoint: token "md" is in tokens.json but not in DESIGN.md',
      'zIndex: token "modal" is "50" in tokens.json and "60" in DESIGN.md',
    ]);
  });

  test("[REQ-HAR-008] other inline code in the Layout and Elevation sections is ignored", () => {
    const body = [
      "## Layout",
      "",
      '`tokens/tokens.json` holds `"breakpoint": {}`.',
      "- `md` is `100px` in prose.",
      "  - `md`: `100px`",
      "",
      "## Elevation & Depth",
      "",
      'Holds `"zIndex": {}`.',
      "",
      "## Shapes",
      "",
      "- `md`: `100px`",
      "",
      "# Other",
      "",
      "- `top`: `1`",
    ];
    expect(drift(tokens(), designDoc([], body))).toEqual([]);
    expect([...sectionTokenLines(designDoc([], body), "Layout")]).toEqual([]);
  });

  test("[REQ-HAR-008] sectionTokenLines reads token lines only inside the named section", () => {
    const markdown = [
      "## Layout",
      "- `sm`: `1px`",
      "## Other",
      "- `lg`: `2px`",
      "## Layout  ",
      "- `xl`: `3px`",
    ].join("\r\n");
    expect([...sectionTokenLines(markdown, "Layout")]).toEqual([
      ["sm", "1px"],
      ["xl", "3px"],
    ]);
  });

  test("[REQ-HAR-008] checkDrift reports missing files, invalid tokens, and differences with the file name", () => {
    const dir = tempDir();
    const tokensFile = join(dir, "tokens.json");
    const designFile = join(dir, "DESIGN.md");
    expect(checkDrift(tokensFile, designFile)).toEqual([
      `design:drift: ${tokensFile}: file is missing`,
    ]);
    writeFileSync(tokensFile, tokens({ color: { primary: "#abcdef" } }));
    expect(checkDrift(tokensFile, designFile)).toEqual([
      `design:drift: ${designFile}: file is missing`,
    ]);
    writeFileSync(designFile, designDoc());
    expect(checkDrift(tokensFile, designFile)).toEqual([
      `design:drift: ${tokensFile}: color: token "primary" is in tokens.json but not in DESIGN.md`,
    ]);
    writeFileSync(tokensFile, "[]");
    expect(checkDrift(tokensFile, designFile)).toEqual([
      `design:drift: ${tokensFile}: root is not an object`,
    ]);
    writeFileSync(tokensFile, tokens());
    writeFileSync(designFile, "---\nname: [unclosed\n---\n");
    const unparsed = checkDrift(tokensFile, designFile);
    expect(unparsed.every((line) => line.startsWith("design:drift: "))).toBe(
      true,
    );
  });

  test("[REQ-HAR-008] the command line exits 1 and prints each failure", () => {
    const dir = tempDir();
    const tokensFile = join(dir, "tokens.json");
    const designFile = join(dir, "DESIGN.md");
    writeFileSync(tokensFile, tokens({ zIndex: { top: "9" } }));
    writeFileSync(designFile, designDoc());
    const cli = captureOutput(() => main([tokensFile, designFile]));
    expect(cli.result).toBe(1);
    expect(cli.stderr).toBe(
      `design:drift: ${tokensFile}: zIndex: token "top" is in tokens.json but not in DESIGN.md\n`,
    );
  });
});
