import katex from "katex";

const MATH = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;

/**
 * Renders one TeX expression to MathML.
 *
 * @param tex - The TeX source.
 * @param display - Whether the expression is display math.
 * @param file - Location used in the failure line.
 * @returns The MathML markup.
 */
export function renderMath(
  tex: string,
  display: boolean,
  file: string,
): string {
  try {
    return katex.renderToString(tex, {
      displayMode: display,
      output: "mathml",
      throwOnError: true,
    });
  } catch {
    const line = `blog: ${file}: invalid math`;
    process.stderr.write(`${line}\n`);
    throw new Error(line);
  }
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

/**
 * Remark plugin that replaces `$...$` and `$$...$$` with KaTeX MathML.
 *
 * @returns The unified plugin.
 */
export function remarkMath(): (
  tree: Parent,
  file: { readonly path?: string; readonly history?: readonly string[] },
) => void {
  return (tree, file) => {
    const location = fileOf(file);
    const visit = (node: Parent): void => {
      const children = node.children;
      if (!Array.isArray(children)) {
        return;
      }
      for (let index = 0; index < children.length; index += 1) {
        const child = children[index] as {
          type?: string;
          value?: string;
          children?: unknown[];
        };
        if (
          child.type === "text" &&
          typeof child.value === "string" &&
          child.value.includes("$")
        ) {
          const parts = splitMath(child.value, location);
          if (parts !== null) {
            children.splice(index, 1, ...parts);
            index += parts.length - 1;
            continue;
          }
        }
        visit(child);
      }
    };
    visit(tree as Parent);
  };
}

function splitMath(
  value: string,
  file: string,
): { type: "text" | "html"; value: string }[] | null {
  MATH.lastIndex = 0;
  const nodes: { type: "text" | "html"; value: string }[] = [];
  let cursor = 0;
  let found = false;
  for (const match of value.matchAll(MATH)) {
    const index = match.index ?? 0;
    if (index > cursor) {
      nodes.push({ type: "text", value: value.slice(cursor, index) });
    }
    const display = match[1] !== undefined;
    const tex = (display ? match[1] : match[2]) ?? "";
    nodes.push({ type: "html", value: renderMath(tex, display, file) });
    cursor = index + match[0].length;
    found = true;
  }
  if (!found) {
    return null;
  }
  if (cursor < value.length) {
    nodes.push({ type: "text", value: value.slice(cursor) });
  }
  return nodes;
}
