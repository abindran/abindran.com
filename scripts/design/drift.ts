import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { lint } from "@google/design.md/linter";
import type { DesignSystemState } from "@google/design.md/linter";
import { parseTokens } from "../tokens/generate.ts";
import type { Token, TokenGroup } from "../tokens/generate.ts";

/**
 * Default token file read by the drift check.
 */
export const TOKENS_FILE = "SDD/design/tokens/tokens.json";

/**
 * Default design document read by the drift check.
 */
export const DESIGN_FILE = "SDD/design/DESIGN.md";

/**
 * `DESIGN.md` sections whose token lines pair with a `tokens.json` group.
 */
export const PROSE_SECTIONS: Readonly<Partial<Record<TokenGroup, string>>> = {
  breakpoint: "Layout",
  zIndex: "Elevation & Depth",
};

/**
 * `DESIGN.md` token groups paired with a `tokens.json` group, for the
 * `omitted` rule.
 */
export const OMITTED_PAIRS: Readonly<Record<string, TokenGroup>> = {
  colors: "color",
  typography: "fontFamily",
  spacing: "spacing",
  rounded: "radius",
};

const TOKEN_LINE = /^- `([A-Za-z0-9-]+)`: `([^`]+)`$/;

/**
 * Reads token lines of the form `` - `<name>`: `<value>` `` from one `##`
 * section of a Markdown document.
 *
 * @param markdown - The `DESIGN.md` text.
 * @param heading - The section heading text after `## `.
 * @returns Token values keyed by name.
 */
export function sectionTokenLines(
  markdown: string,
  heading: string,
): Map<string, string> {
  const tokens = new Map<string, string>();
  let inSection = false;
  for (const line of markdown.split(/\r?\n/)) {
    const h2 = /^##\s+(.+?)\s*$/.exec(line);
    if (h2 !== null) {
      inSection = h2[1] === heading;
      continue;
    }
    if (/^#\s/.test(line)) {
      inSection = false;
      continue;
    }
    const match = inSection ? TOKEN_LINE.exec(line) : null;
    if (match !== null) {
      tokens.set(match[1] ?? "", match[2] ?? "");
    }
  }
  return tokens;
}

function groupTokens(
  tokens: readonly Token[],
  group: TokenGroup,
): Map<string, string> {
  return new Map(
    tokens
      .filter((token) => token.group === group)
      .map((token) => [token.name, token.value]),
  );
}

function compareMaps(
  label: string,
  fromTokens: ReadonlyMap<string, string>,
  fromDesign: ReadonlyMap<string, string>,
  normalize: (value: string) => string,
): string[] {
  const failures: string[] = [];
  for (const [name, value] of fromTokens) {
    const other = fromDesign.get(name);
    if (other === undefined) {
      failures.push(
        `${label}: token "${name}" is in tokens.json but not in DESIGN.md`,
      );
    } else if (normalize(value) !== normalize(other)) {
      failures.push(
        `${label}: token "${name}" is "${value}" in tokens.json and "${other}" in DESIGN.md`,
      );
    }
  }
  for (const name of fromDesign.keys()) {
    if (!fromTokens.has(name)) {
      failures.push(
        `${label}: token "${name}" is in DESIGN.md but not in tokens.json`,
      );
    }
  }
  return failures;
}

function compareSets(
  label: string,
  fromTokens: ReadonlySet<string>,
  fromDesign: ReadonlySet<string>,
): string[] {
  const failures: string[] = [];
  for (const value of fromTokens) {
    if (!fromDesign.has(value)) {
      failures.push(
        `${label}: value "${value}" is in tokens.json but not in DESIGN.md`,
      );
    }
  }
  for (const value of fromDesign) {
    if (!fromTokens.has(value)) {
      failures.push(
        `${label}: value "${value}" is in DESIGN.md but not in tokens.json`,
      );
    }
  }
  return failures;
}

/**
 * Compares parsed tokens with a parsed design system and its Markdown text.
 *
 * @param tokens - Tokens from `tokens.json`.
 * @param design - `report.designSystem` from `lint()`.
 * @param markdown - The `DESIGN.md` text, for the prose token lines.
 * @returns One reason per disagreement, empty when the files agree.
 */
export function compareDesign(
  tokens: readonly Token[],
  design: DesignSystemState,
  markdown: string,
): string[] {
  const dimension = (value: { value: number; unit: string }): string =>
    `${String(value.value)}${value.unit}`;
  const same = (value: string): string => value;
  const failures = [
    ...compareMaps(
      "color",
      groupTokens(tokens, "color"),
      new Map([...design.colors].map(([name, color]) => [name, color.hex])),
      (value) => value.toLowerCase(),
    ),
    ...compareSets(
      "fontFamily",
      new Set(groupTokens(tokens, "fontFamily").values()),
      new Set(
        [...design.typography.values()].flatMap((typography) =>
          typography.fontFamily === undefined ? [] : [typography.fontFamily],
        ),
      ),
    ),
    ...compareMaps(
      "spacing",
      groupTokens(tokens, "spacing"),
      new Map(
        [...design.spacing].map(([name, value]) => [name, dimension(value)]),
      ),
      same,
    ),
    ...compareMaps(
      "radius",
      groupTokens(tokens, "radius"),
      new Map(
        [...design.rounded].map(([name, value]) => [name, dimension(value)]),
      ),
      same,
    ),
  ];
  for (const [group, heading] of Object.entries(PROSE_SECTIONS)) {
    failures.push(
      ...compareMaps(
        group,
        groupTokens(tokens, group as TokenGroup),
        sectionTokenLines(markdown, heading),
        same,
      ),
    );
  }
  for (const omitted of design.omitted ?? []) {
    const group = OMITTED_PAIRS[omitted.section];
    if (group !== undefined && tokens.some((token) => token.group === group)) {
      failures.push(
        `${group}: DESIGN.md omits "${omitted.section}" but tokens.json has ${group} values`,
      );
    }
  }
  return failures;
}

/**
 * Reads both design files and compares them.
 *
 * @param tokensFile - Path of `tokens.json`.
 * @param designFile - Path of `DESIGN.md`.
 * @returns One failure line per disagreement, empty when the files agree.
 */
export function checkDrift(tokensFile: string, designFile: string): string[] {
  let tokenSource: string;
  let markdown: string;
  try {
    tokenSource = readFileSync(tokensFile, "utf8");
  } catch {
    return [`design:drift: ${tokensFile}: file is missing`];
  }
  try {
    markdown = readFileSync(designFile, "utf8");
  } catch {
    return [`design:drift: ${designFile}: file is missing`];
  }
  const parsed = parseTokens(tokenSource);
  if (parsed.errors.length > 0) {
    return parsed.errors.map(
      (error) => `design:drift: ${tokensFile}: ${error}`,
    );
  }
  let design: DesignSystemState;
  try {
    design = lint(markdown, { filePath: designFile }).designSystem;
  } catch (error) {
    return [`design:drift: ${designFile}: cannot parse: ${String(error)}`];
  }
  return compareDesign(parsed.tokens, design, markdown).map(
    (reason) => `design:drift: ${tokensFile}: ${reason}`,
  );
}

/**
 * Runs the drift check command line.
 *
 * @param argv - Optional `tokens.json` and `DESIGN.md` paths.
 * @returns The process exit code.
 */
export function main(argv: readonly string[]): number {
  const failures = checkDrift(argv[0] ?? TOKENS_FILE, argv[1] ?? DESIGN_FILE);
  for (const failure of failures) {
    process.stderr.write(`${failure}\n`);
  }
  return failures.length > 0 ? 1 : 0;
}

if (import.meta.url === pathToFileURL(resolve(process.argv[1] ?? "")).href) {
  process.exitCode = main(process.argv.slice(2));
}
