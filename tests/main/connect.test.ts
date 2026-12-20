import { describe, expect, test } from "vitest";
import {
  connectLinks,
  homeDescription,
  labelForUrl,
} from "../../apps/main/src/lib/connect.ts";
import { parseProfile } from "../../packages/profile/src/index.ts";
import { readRepoFile } from "../helpers.ts";

describe("main connect", () => {
  test("[REQ-MAIN-005] sameAs and email render labeled touch links", () => {
    const profile = parseProfile({
      name: "abindran",
      bio: "",
      email: "hello@abindran.com",
      sameAs: [
        "https://github.com/abindran",
        "https://x.com/abindran",
        "https://www.linkedin.com/in/abindran",
      ],
    });
    const links = connectLinks(profile);
    expect(links).toEqual([
      { href: "https://github.com/abindran", label: "GitHub" },
      { href: "https://x.com/abindran", label: "X" },
      { href: "https://www.linkedin.com/in/abindran", label: "LinkedIn" },
      { href: "mailto:hello@abindran.com", label: "Email" },
    ]);
    expect(labelForUrl("https://github.com/abindran")).toBe("GitHub");
  });

  test("[REQ-MAIN-005] empty sameAs and email show the empty copy", () => {
    const profile = parseProfile({ name: "abindran", bio: "", sameAs: [] });
    expect(connectLinks(profile)).toEqual([]);
    const source = readRepoFile("apps/main/src/components/Connect.astro");
    expect(source).toContain("No social or contact links yet.");
    expect(homeDescription("")).toBe("abindran.com home page.");
    expect(homeDescription("Unique bio")).toBe("Unique bio");
    expect(homeDescription("Taken", ["Taken"])).toBe("abindran.com home page.");
  });
});
