import type { ReactNode } from "react";
import {
  assertSandbox,
  type GodboltLang,
  type SandboxKind,
  type SandpackTemplate,
} from "../lib/sandbox.ts";

/**
 * Props for the MDX `Sandbox` component.
 */
export interface SandboxProps {
  readonly kind: SandboxKind;
  readonly template?: SandpackTemplate;
  readonly lang?: GodboltLang;
  readonly children?: ReactNode;
}

function decodeEntities(text: string): string {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function fromParsed(node: unknown): string {
  if (node === null || node === undefined || node === false) {
    return "";
  }
  if (typeof node === "string" || typeof node === "number") {
    return decodeEntities(String(node));
  }
  if (Array.isArray(node)) {
    return node.map(fromParsed).join("");
  }
  if (typeof node === "object") {
    const record = node as {
      props?: { children?: unknown; value?: unknown };
      value?: unknown;
    };
    if (typeof record.value === "string" || typeof record.value === "number") {
      return decodeEntities(String(record.value));
    }
    if (record.props) {
      if (
        typeof record.props.value === "string" ||
        typeof record.props.value === "number"
      ) {
        return decodeEntities(String(record.props.value));
      }
      return fromParsed(record.props.children);
    }
  }
  return "";
}

function sourceOf(children: ReactNode): string {
  try {
    return fromParsed(JSON.parse(JSON.stringify(children)) as unknown);
  } catch {
    return fromParsed(children);
  }
}

/**
 * Renders a static sandbox placeholder. The runtime loads later.
 *
 * @param props - Kind, template or lang, and source children.
 * @returns The placeholder markup.
 */
export default function Sandbox(props: SandboxProps) {
  const source = sourceOf(props.children).replace(/^\n+|\n+$/g, "");
  assertSandbox(props.kind, props.template, props.lang, "sandbox");
  const payload = JSON.stringify({
    k: props.kind === "sandpack" ? "sp" : "gb",
    t: props.template ?? null,
    l: props.lang ?? null,
    s: source,
  });
  return (
    <div className="sandbox" data-sandbox={payload}>
      <pre>{source}</pre>
      <button type="button">Load sandbox</button>
    </div>
  );
}
