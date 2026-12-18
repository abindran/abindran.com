import { describe, expect, test } from "vitest";
import {
  assertSandbox,
  godboltUrl,
  remarkSandbox,
} from "../../apps/blog/src/lib/sandbox.ts";
import { readRepoFile } from "../helpers.ts";

describe("sandbox", () => {
  test("[REQ-READ-008] Sandbox is a static placeholder and sandpack is not a static import", () => {
    const component = readRepoFile("apps/blog/src/components/Sandbox.tsx");
    const binder = readRepoFile("apps/blog/src/scripts/sandbox.ts");
    expect(component).toContain("Load sandbox");
    expect(component).toContain("data-sandbox");
    expect(component).not.toContain("@codesandbox/sandpack-react");
    expect(binder).toContain('import("@codesandbox/sandpack-react")');
    expect(binder).toContain("godboltUrl");
    const url = godboltUrl("rust", "fn main() {}");
    expect(url).toContain("https://godbolt.org/");
    expect(url).toContain("fn");
    expect(url).toContain("main");
  });

  test("[REQ-READ-008] unknown sandbox props fail the build line", () => {
    expect(() =>
      assertSandbox("other", undefined, undefined, "post.mdx"),
    ).toThrow("blog: post.mdx: unknown sandbox");
    expect(() =>
      assertSandbox("sandpack", "vue", undefined, "post.mdx"),
    ).toThrow("blog: post.mdx: unknown sandbox");
    expect(() => assertSandbox("godbolt", undefined, "go", "post.mdx")).toThrow(
      "blog: post.mdx: unknown sandbox",
    );
    const plugin = remarkSandbox();
    expect(() =>
      plugin(
        {
          children: [
            {
              type: "mdxJsxFlowElement",
              name: "Sandbox",
              attributes: [
                { name: "kind", value: "sandpack" },
                { name: "template", value: "react" },
              ],
            },
          ],
        },
        { path: "ok.mdx" },
      ),
    ).not.toThrow();
  });
});
