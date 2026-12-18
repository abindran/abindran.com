const TEMPLATES = new Set(["javascript", "typescript", "react", "html", "css"]);
const LANGS = new Set(["c", "cpp", "rust", "linux"]);

/**
 * Sandbox kinds supported by this feature.
 */
export type SandboxKind = "sandpack" | "godbolt";

/**
 * Sandpack templates supported by this feature.
 */
export type SandpackTemplate =
  "javascript" | "typescript" | "react" | "html" | "css";

/**
 * Godbolt languages supported by this feature.
 */
export type GodboltLang = "c" | "cpp" | "rust" | "linux";

/**
 * Validates Sandbox props against the allowed sets.
 *
 * @param kind - The sandbox kind.
 * @param template - Sandpack template when `kind` is sandpack.
 * @param lang - Godbolt language when `kind` is godbolt.
 * @param file - Location used in the failure line.
 */
export function assertSandbox(
  kind: string,
  template: string | undefined,
  lang: string | undefined,
  file: string,
): void {
  if (kind === "sandpack") {
    if (template === undefined || !TEMPLATES.has(template)) {
      fail(file);
    }
    return;
  }
  if (kind === "godbolt") {
    if (lang === undefined || !LANGS.has(lang)) {
      fail(file);
    }
    return;
  }
  fail(file);
}

function fail(file: string): never {
  const line = `blog: ${file}: unknown sandbox`;
  process.stderr.write(`${line}\n`);
  throw new Error(line);
}

/**
 * Builds a Godbolt iframe URL that includes the source.
 *
 * @param lang - The Godbolt language.
 * @param source - The source text.
 * @returns An `https://godbolt.org/` URL.
 */
export function godboltUrl(lang: GodboltLang, source: string): string {
  const params = new URLSearchParams({ lang, source });
  return `https://godbolt.org/#${params.toString()}`;
}

interface Parent {
  children?: unknown[];
}

function fileOf(file: {
  readonly path?: string;
  readonly history?: readonly string[];
}): string {
  return file.path || file.history?.[0] || "unknown";
}

function attr(
  node: { attributes?: readonly { name?: string; value?: unknown }[] },
  name: string,
): string | undefined {
  const match = node.attributes?.find((item) => item.name === name);
  const value = match?.value;
  if (typeof value === "string") {
    return value;
  }
  if (
    value !== null &&
    typeof value === "object" &&
    "value" in (value as object) &&
    typeof (value as { value: unknown }).value === "string"
  ) {
    return (value as { value: string }).value;
  }
  return undefined;
}

/**
 * Remark plugin that rejects unknown Sandbox props at build time.
 *
 * @returns The unified plugin.
 */
export function remarkSandbox(): (
  tree: Parent,
  file: { readonly path?: string; readonly history?: readonly string[] },
) => void {
  return (tree, file) => {
    const location = fileOf(file);
    const visit = (node: {
      type?: string;
      name?: string;
      attributes?: readonly { name?: string; value?: unknown }[];
      children?: unknown[];
    }): void => {
      if (
        (node.type === "mdxJsxFlowElement" ||
          node.type === "mdxJsxTextElement") &&
        node.name === "Sandbox"
      ) {
        assertSandbox(
          attr(node, "kind") ?? "",
          attr(node, "template"),
          attr(node, "lang"),
          location,
        );
      }
      const children = node.children;
      if (!Array.isArray(children)) {
        return;
      }
      for (const child of children) {
        visit(
          child as {
            type?: string;
            name?: string;
            attributes?: readonly { name?: string; value?: unknown }[];
            children?: unknown[];
          },
        );
      }
    };
    visit(tree as { type?: string; children?: unknown[] });
  };
}
