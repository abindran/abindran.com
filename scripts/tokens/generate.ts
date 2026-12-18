import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

/**
 * Required top-level keys of `tokens.json`, in output order.
 */
export const TOKEN_GROUPS = [
  "color",
  "fontFamily",
  "spacing",
  "radius",
  "breakpoint",
  "zIndex",
] as const;

/**
 * One required top-level key of `tokens.json`.
 */
export type TokenGroup = (typeof TOKEN_GROUPS)[number];

/**
 * How one token group maps to a custom property prefix and a Tailwind bridge key.
 */
export interface GroupMapping {
  readonly prefix: string;
  readonly bridgeKey: string;
  readonly literalInBridge: boolean;
}

/**
 * Custom property prefix and Tailwind bridge key for each token group.
 */
export const GROUP_MAPPINGS: Readonly<Record<TokenGroup, GroupMapping>> = {
  color: { prefix: "--color-", bridgeKey: "colors", literalInBridge: false },
  fontFamily: {
    prefix: "--font-family-",
    bridgeKey: "fontFamily",
    literalInBridge: false,
  },
  spacing: {
    prefix: "--spacing-",
    bridgeKey: "spacing",
    literalInBridge: false,
  },
  radius: {
    prefix: "--radius-",
    bridgeKey: "borderRadius",
    literalInBridge: false,
  },
  breakpoint: {
    prefix: "--breakpoint-",
    bridgeKey: "screens",
    literalInBridge: true,
  },
  zIndex: { prefix: "--z-index-", bridgeKey: "zIndex", literalInBridge: false },
};

/**
 * Generated file names, in output order.
 */
export const OUTPUT_FILES = [
  "tokens.css",
  "tailwind-theme.js",
  "tailwind-theme.d.ts",
] as const;

/**
 * One resolved design token.
 */
export interface Token {
  readonly group: TokenGroup;
  readonly name: string;
  readonly value: string;
}

/**
 * Result of parsing a token file: the tokens, or the reasons it is invalid.
 */
export interface ParseResult {
  readonly tokens: Token[];
  readonly errors: string[];
}

const KEY_SEGMENT = /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/;
const FORBIDDEN_LEAF = /[;{}\r\n\u2028\u2029]/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTokenGroup(key: string): key is TokenGroup {
  return (TOKEN_GROUPS as readonly string[]).includes(key);
}

function compareCodePoints(a: string, b: string): number {
  if (a < b) {
    return -1;
  }
  return a > b ? 1 : 0;
}

/**
 * Converts one camelCase key segment to kebab-case.
 *
 * @param segment - A token key segment such as `brandPrimary`.
 * @returns The kebab-case segment, such as `brand-primary`.
 */
export function toKebabCase(segment: string): string {
  return segment
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
}

function collectTokens(
  group: TokenGroup,
  node: Record<string, unknown>,
  path: string[],
  tokens: Token[],
  errors: string[],
): void {
  for (const key of Object.keys(node)) {
    const location = [group, ...path, key].join(".");
    if (!KEY_SEGMENT.test(key)) {
      errors.push(`${location}: key segment "${key}" is not valid`);
      continue;
    }
    const value = node[key];
    if (isRecord(value)) {
      collectTokens(group, value, [...path, key], tokens, errors);
      continue;
    }
    if (typeof value !== "string" || value.length === 0) {
      errors.push(`${location}: value must be an object or a non-empty string`);
      continue;
    }
    if (FORBIDDEN_LEAF.test(value)) {
      errors.push(`${location}: value contains ";", "{", "}", or a line break`);
      continue;
    }
    tokens.push({
      group,
      name: [...path, key].map(toKebabCase).join("-"),
      value,
    });
  }
}

/**
 * Parses and validates the text of `tokens.json`.
 *
 * @param source - The raw JSON text.
 * @returns The tokens sorted by group order and name, and every validation error.
 */
export function parseTokens(source: string): ParseResult {
  let root: unknown;
  try {
    root = JSON.parse(source);
  } catch {
    return { tokens: [], errors: ["input is not valid JSON"] };
  }
  if (!isRecord(root)) {
    return { tokens: [], errors: ["root is not an object"] };
  }
  const errors: string[] = [];
  const tokens: Token[] = [];
  for (const key of Object.keys(root)) {
    if (!isTokenGroup(key)) {
      errors.push(`${key}: unknown top-level key`);
    }
  }
  for (const group of TOKEN_GROUPS) {
    if (!(group in root)) {
      errors.push(`${group}: required key is missing`);
      continue;
    }
    const value = root[group];
    if (!isRecord(value)) {
      errors.push(`${group}: group value is not an object`);
      continue;
    }
    collectTokens(group, value, [], tokens, errors);
  }
  const seen = new Set<string>();
  for (const token of tokens) {
    const property = customPropertyName(token);
    if (seen.has(property)) {
      errors.push(
        `${token.group}: two token paths produce the custom property ${property}`,
      );
    }
    seen.add(property);
  }
  const order = (token: Token): number => TOKEN_GROUPS.indexOf(token.group);
  tokens.sort(
    (a, b) => order(a) - order(b) || compareCodePoints(a.name, b.name),
  );
  return { tokens, errors };
}

/**
 * Builds the custom property name for a token.
 *
 * @param token - A parsed token.
 * @returns The custom property name, such as `--color-brand-primary`.
 */
export function customPropertyName(token: Token): string {
  return `${GROUP_MAPPINGS[token.group].prefix}${token.name}`;
}

/**
 * Renders `tokens.css` from sorted tokens.
 *
 * @param tokens - Tokens from {@link parseTokens}.
 * @returns One `:root` rule with one custom property per token.
 */
export function renderCss(tokens: readonly Token[]): string {
  const lines = tokens.map(
    (token) => `  ${customPropertyName(token)}: ${token.value};\n`,
  );
  return `:root {\n${lines.join("")}}\n`;
}

/**
 * Builds the Tailwind v3 `theme` object from sorted tokens.
 *
 * @param tokens - Tokens from {@link parseTokens}.
 * @returns An object with one key per bridge group, in table order.
 */
export function buildTheme(
  tokens: readonly Token[],
): Record<string, Record<string, string>> {
  const theme: Record<string, Record<string, string>> = {};
  for (const group of TOKEN_GROUPS) {
    const mapping = GROUP_MAPPINGS[group];
    const entries: Record<string, string> = {};
    for (const token of tokens) {
      if (token.group === group) {
        entries[token.name] = mapping.literalInBridge
          ? token.value
          : `var(${customPropertyName(token)})`;
      }
    }
    theme[mapping.bridgeKey] = entries;
  }
  return theme;
}

/**
 * Renders `tailwind-theme.js` from sorted tokens.
 *
 * @param tokens - Tokens from {@link parseTokens}.
 * @returns The bridge module source.
 */
export function renderBridge(tokens: readonly Token[]): string {
  return `export const theme = ${JSON.stringify(buildTheme(tokens), null, 2)};\n`;
}

/**
 * Renders `tailwind-theme.d.ts`. The declaration does not depend on the tokens.
 *
 * @returns The bridge type declaration source.
 */
export function renderDeclaration(): string {
  const keys = TOKEN_GROUPS.map(
    (group) =>
      `  readonly ${GROUP_MAPPINGS[group].bridgeKey}: Readonly<Record<string, string>>;\n`,
  );
  return `/**\n * Tailwind theme bridge generated from \`SDD/design/tokens/tokens.json\`.\n */\nexport declare const theme: {\n${keys.join("")}};\n`;
}

/**
 * Builds every generated file in memory.
 *
 * @param source - The raw text of `tokens.json`.
 * @returns The file contents keyed by file name, or the validation errors.
 */
export function buildOutputs(source: string): {
  readonly files: Map<string, string>;
  readonly errors: string[];
} {
  const { tokens, errors } = parseTokens(source);
  const files = new Map<string, string>();
  if (errors.length > 0) {
    return { files, errors };
  }
  files.set("tokens.css", renderCss(tokens));
  files.set("tailwind-theme.js", renderBridge(tokens));
  files.set("tailwind-theme.d.ts", renderDeclaration());
  return { files, errors };
}

/**
 * Command line options of the codegen script.
 */
export interface GenerateOptions {
  readonly input: string;
  readonly outDir: string;
  readonly check: boolean;
}

/**
 * Parses command line arguments.
 *
 * @param argv - Arguments after the script path.
 * @returns The options, or an error message for an unknown or incomplete flag.
 */
export function parseArgs(
  argv: readonly string[],
): GenerateOptions | { readonly error: string } {
  let input = "SDD/design/tokens/tokens.json";
  let outDir = "packages/design-tokens/generated";
  let check = false;
  for (let index = 0; index < argv.length; index += 1) {
    const flag = argv[index];
    if (flag === "--check") {
      check = true;
      continue;
    }
    const value = argv[index + 1];
    if ((flag === "--input" || flag === "--out-dir") && value !== undefined) {
      if (flag === "--input") {
        input = value;
      } else {
        outDir = value;
      }
      index += 1;
      continue;
    }
    return { error: `unknown or incomplete argument ${String(flag)}` };
  }
  return { input, outDir, check };
}

/**
 * Generates the token files, or with `check` compares them with the files on disk.
 *
 * @param options - Input path, output directory, and check mode.
 * @returns One failure line per problem, empty on success.
 */
export function generate(options: GenerateOptions): string[] {
  const name = options.check ? "tokens:check" : "tokens:generate";
  let source: string;
  try {
    source = readFileSync(options.input, "utf8");
  } catch {
    return [`${name}: ${options.input}: input file is missing`];
  }
  const { files, errors } = buildOutputs(source);
  if (errors.length > 0) {
    return errors.map((error) => `${name}: ${options.input}: ${error}`);
  }
  if (options.check) {
    const failures: string[] = [];
    for (const [file, content] of files) {
      const path = join(options.outDir, file);
      let current: string | null;
      try {
        current = readFileSync(path, "utf8");
      } catch {
        current = null;
      }
      if (current !== content) {
        failures.push(
          `${name}: ${path}: differs from the output of tokens:generate`,
        );
      }
    }
    return failures;
  }
  mkdirSync(options.outDir, { recursive: true });
  for (const [file, content] of files) {
    writeFileSync(join(options.outDir, file), content);
  }
  return [];
}

/**
 * Runs the codegen command line.
 *
 * @param argv - Arguments after the script path.
 * @returns The process exit code.
 */
export function main(argv: readonly string[]): number {
  const options = parseArgs(argv);
  if ("error" in options) {
    process.stderr.write(`tokens:generate: ${options.error}\n`);
    return 1;
  }
  const failures = generate(options);
  for (const failure of failures) {
    process.stderr.write(`${failure}\n`);
  }
  return failures.length > 0 ? 1 : 0;
}

if (import.meta.url === pathToFileURL(resolve(process.argv[1] ?? "")).href) {
  process.exitCode = main(process.argv.slice(2));
}
