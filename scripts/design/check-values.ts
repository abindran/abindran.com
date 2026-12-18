import { readFileSync, readdirSync } from "node:fs";
import { extname, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

/**
 * File extensions the scan reads under `apps/*\/src`.
 */
export const SCANNED_EXTENSIONS = [
  ".astro",
  ".ts",
  ".tsx",
  ".js",
  ".mjs",
  ".html",
  ".md",
  ".mdx",
] as const;

/**
 * One hard-coded design value found by the scan.
 */
export interface Finding {
  readonly file: string;
  readonly line: number;
  readonly column: number;
  readonly reason: string;
}

interface Pattern {
  readonly regex: RegExp;
  readonly reason: string;
}

/**
 * Patterns that mark a hard-coded design value, from REQ-HAR-003.
 */
export const PATTERNS: readonly Pattern[] = [
  { regex: /<style(?=[\s>/])/gi, reason: "style element" },
  {
    regex: /(?<=<[A-Za-z][^<>]*\s)style(?=\s*=|:)/g,
    reason: "inline style attribute",
  },
  {
    regex:
      /\.style\s*(\.(?!css\b)|\[|=(?!=))|\.setAttribute\(\s*["'`]style["'`]/g,
    reason: "inline style set from script",
  },
  {
    regex:
      /(^|[\s"'`:])-?(scroll-)?(m|p)[trblxyse]?-\[|(^|[\s"'`:])(gap(-[xy])?|space-[xy]|inset(-[xy])?|top|right|bottom|left|rounded(-[a-z]+)*)-\[|(^|[\s"'`])(min|max)-\[/gm,
    reason: "Tailwind arbitrary spacing, radius, or breakpoint value",
  },
  {
    regex: /\(\s*(min-|max-)?(device-)?width\s*:\s*[\d.]/g,
    reason: "literal width media query",
  },
];

const LEADING_DELIMITER = /[\s"'`:]/;

function blank(text: string): string {
  return text.replace(/[^\n]/g, " ");
}

function maskInlineCode(line: string): string {
  let result = "";
  let index = 0;
  while (index < line.length) {
    if (line[index] !== "`") {
      result += line[index];
      index += 1;
      continue;
    }
    let runEnd = index;
    while (line[runEnd] === "`") {
      runEnd += 1;
    }
    const run = line.slice(index, runEnd);
    let search = runEnd;
    let closeStart = -1;
    while (search < line.length) {
      const found = line.indexOf(run, search);
      if (found === -1) {
        break;
      }
      let foundEnd = found + run.length;
      while (line[foundEnd] === "`") {
        foundEnd += 1;
      }
      if (foundEnd - found === run.length) {
        closeStart = found;
        break;
      }
      search = foundEnd;
    }
    if (closeStart === -1) {
      result += run;
      index = runEnd;
      continue;
    }
    const closeEnd = closeStart + run.length;
    result += blank(line.slice(index, closeEnd));
    index = closeEnd;
  }
  return result;
}

/**
 * Replaces fenced code blocks and inline code spans with spaces, keeping line
 * and column positions.
 *
 * @param text - Markdown or MDX source.
 * @returns The text with code replaced by spaces.
 */
export function maskMarkdownCode(text: string): string {
  const lines = text.split("\n");
  const output: string[] = [];
  let fence: { readonly char: string; readonly length: number } | null = null;
  for (const line of lines) {
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line);
    if (fence === null) {
      if (marker !== null) {
        const opener = marker[1] ?? "";
        const info = line.slice(marker[0].length);
        if (opener.startsWith("~") || !info.includes("`")) {
          fence = { char: opener.slice(0, 1), length: opener.length };
          output.push(blank(line));
          continue;
        }
      }
      output.push(maskInlineCode(line));
      continue;
    }
    output.push(blank(line));
    const closer = /^ {0,3}(`{3,}|~{3,})\s*$/.exec(line)?.[1];
    if (
      closer !== undefined &&
      closer[0] === fence.char &&
      closer.length >= fence.length
    ) {
      fence = null;
    }
  }
  return output.join("\n");
}

function position(
  text: string,
  offset: number,
): { line: number; column: number } {
  const before = text.slice(0, offset);
  const line = before.split("\n").length;
  const column = offset - before.lastIndexOf("\n");
  return { line, column };
}

/**
 * Scans one file's text for hard-coded design values.
 *
 * @param file - The path reported in each finding.
 * @param text - The file's text.
 * @returns The findings, sorted by line and column.
 */
export function scanText(file: string, text: string): Finding[] {
  const extension = extname(file).toLowerCase();
  const source =
    extension === ".md" || extension === ".mdx" ? maskMarkdownCode(text) : text;
  const findings: Finding[] = [];
  for (const pattern of PATTERNS) {
    for (const match of source.matchAll(pattern.regex)) {
      let offset = match.index;
      const end = offset + match[0].length;
      while (offset < end - 1 && LEADING_DELIMITER.test(source[offset] ?? "")) {
        offset += 1;
      }
      findings.push({
        file,
        ...position(source, offset),
        reason: pattern.reason,
      });
    }
  }
  return findings.sort((a, b) => a.line - b.line || a.column - b.column);
}

function walk(directory: string, files: string[]): void {
  let entries;
  try {
    entries = readdirSync(directory, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      walk(path, files);
    } else if (
      entry.isFile() &&
      (SCANNED_EXTENSIONS as readonly string[]).includes(
        extname(entry.name).toLowerCase(),
      )
    ) {
      files.push(path);
    }
  }
}

/**
 * Lists the files the scan reads: `apps/*\/src/**` with a scanned extension.
 *
 * @param root - The repository root.
 * @returns Paths relative to `root`, with `/` separators, sorted.
 */
export function listFiles(root: string): string[] {
  const files: string[] = [];
  let apps;
  try {
    apps = readdirSync(join(root, "apps"), { withFileTypes: true });
  } catch {
    return files;
  }
  for (const app of apps) {
    if (app.isDirectory()) {
      walk(join(root, "apps", app.name, "src"), files);
    }
  }
  return files
    .map((file) => relative(root, file).split(sep).join("/"))
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

/**
 * Formats a finding as one output line.
 *
 * @param finding - A finding from {@link scanText}.
 * @returns `lint:design-values: <file>:<line>:<column>: <reason>`.
 */
export function formatFinding(finding: Finding): string {
  return `lint:design-values: ${finding.file}:${String(finding.line)}:${String(finding.column)}: ${finding.reason}`;
}

/**
 * Scans every app source file under a root.
 *
 * @param root - The repository root.
 * @returns Every finding, in file order.
 */
export function scan(root: string): Finding[] {
  return listFiles(root).flatMap((file) =>
    scanText(file, readFileSync(join(root, file), "utf8")),
  );
}

/**
 * Runs the scan from the current directory.
 *
 * @returns The process exit code.
 */
export function main(): number {
  const findings = scan(process.cwd());
  for (const finding of findings) {
    process.stderr.write(`${formatFinding(finding)}\n`);
  }
  return findings.length > 0 ? 1 : 0;
}

if (import.meta.url === pathToFileURL(resolve(process.argv[1] ?? "")).href) {
  process.exitCode = main();
}
