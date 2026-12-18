import { describe, expect, test } from "vitest";
import { renderMath } from "../../apps/blog/src/lib/math.ts";
import { captureOutput } from "../helpers.ts";

describe("math", () => {
  test("[REQ-READ-002] KaTeX emits MathML and invalid math fails the build line", () => {
    const inline = renderMath("1+1", false, "post.mdx");
    const display = renderMath("2+2", true, "post.mdx");
    expect(inline).toContain("<math");
    expect(display).toContain('display="block"');
    expect(inline).not.toContain("katex.min.js");
    const captured = captureOutput(() => {
      expect(() => renderMath("\\bad", false, "post.mdx")).toThrow(
        /invalid math/,
      );
    });
    expect(captured.stderr).toContain("blog: post.mdx: invalid math");
  });
});
