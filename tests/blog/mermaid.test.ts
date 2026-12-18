import { describe, expect, test, vi } from "vitest";
import { renderDiagram } from "../../apps/blog/src/lib/diagram.ts";

describe("diagrams", () => {
  test("[REQ-READ-003] a flowchart is SVG and a bad fence falls back", async () => {
    const svg = await renderDiagram("flowchart LR\n  A-->B", "post.mdx");
    expect(svg).toContain("<svg");
    expect(svg).toContain('role="img"');
    expect(svg).toContain("<title>Diagram</title>");
    let stderr = "";
    const spy = vi
      .spyOn(process.stderr, "write")
      .mockImplementation((chunk) => {
        stderr += String(chunk);
        return true;
      });
    const fallback = await renderDiagram("not mermaid", "post.mdx");
    spy.mockRestore();
    expect(stderr).toContain("mermaid: post.mdx: diagram failed to parse");
    expect(fallback).toContain("Diagram failed to render.");
    expect(fallback).toContain("not mermaid");
  });
});
