import { createHash } from "node:crypto";
import mermaid from "mermaid";

let ready = false;

function ensureMermaid(): void {
  if (ready) {
    return;
  }
  mermaid.initialize({ startOnLoad: false });
  ready = true;
}

function escapeText(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function diagramId(source: string): string {
  return `diagram-${createHash("sha256").update(source).digest("hex").slice(0, 12)}`;
}

/**
 * Renders a Mermaid fence to a figure.
 *
 * A parse failure returns the readable fallback and writes a stderr warning.
 * It does not throw.
 *
 * @param source - The fence text.
 * @param file - Location used in the warning.
 * @returns The figure markup.
 */
export async function renderDiagram(
  source: string,
  file: string,
): Promise<string> {
  ensureMermaid();
  try {
    const rendered = await mermaid.render(diagramId(source), source);
    const svg = withTitle(rendered.svg, "Diagram");
    return `<figure class="diagram">${svg}</figure>`;
  } catch {
    process.stderr.write(`mermaid: ${file}: diagram failed to parse\n`);
    return `<figure class="diagram"><p>Diagram failed to render.</p><pre>${escapeText(source)}</pre></figure>`;
  }
}

function withTitle(svg: string, title: string): string {
  const titled = svg.includes("<title>")
    ? svg
    : svg.replace(/(<svg\b[^>]*>)/, `$1<title>${escapeText(title)}</title>`);
  if (/\brole=/.test(titled)) {
    return titled;
  }
  return titled.replace("<svg", '<svg role="img"');
}

interface CodeNode {
  type: string;
  lang?: string | null;
  value?: string;
}

/**
 * Remark plugin that replaces `mermaid` fences with build-time figures.
 *
 * @returns The unified plugin.
 */
export function remarkDiagrams(): (
  tree: { readonly children?: readonly unknown[] },
  file: { readonly path?: string; readonly history?: readonly string[] },
) => Promise<void> {
  return async (tree, file) => {
    const location = file.path || file.history?.[0] || "unknown";
    const nodes: CodeNode[] = [];
    const visit = (node: { type?: string; children?: unknown[] }): void => {
      if (node.type === "code") {
        nodes.push(node as CodeNode);
      }
      for (const child of node.children ?? []) {
        visit(child as { type?: string; children?: unknown[] });
      }
    };
    visit(tree as { type?: string; children?: unknown[] });
    for (const node of nodes) {
      if (node.lang !== "mermaid" || typeof node.value !== "string") {
        continue;
      }
      const html = node as CodeNode & { value: string };
      html.type = "html";
      html.value = await renderDiagram(node.value, location);
    }
  };
}
