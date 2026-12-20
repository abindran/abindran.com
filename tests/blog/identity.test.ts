import { describe, expect, test } from "vitest";
import { personNode } from "../../packages/profile/src/index.ts";
import { homeGraph } from "../../apps/blog/src/lib/seo.ts";

describe("identity", () => {
  test("[REQ-BLOG-004] [REQ-MAIN-009] both homepages share one Person node", () => {
    const profile = { name: "abindran", bio: "", sameAs: [] as string[] };
    const main = homeGraph(profile, "https://abindran.com", "abindran.com");
    const blog = homeGraph(
      profile,
      "https://blog.abindran.com",
      "blog.abindran.com",
    );
    const person = personNode(profile);
    expect((main["@graph"] as unknown[])[0]).toEqual(person);
    expect((blog["@graph"] as unknown[])[0]).toEqual(person);
    expect(person.url).toBe("https://abindran.com/");
    expect((main["@graph"] as { url: string }[])[1]?.url).toBe(
      "https://abindran.com",
    );
    expect((blog["@graph"] as { url: string }[])[1]?.url).toBe(
      "https://blog.abindran.com",
    );
  });
});
