import { describe, expect, test } from "vitest";
import { parseProfile } from "../../packages/profile/src/index.ts";
import { readRepoFile } from "../helpers.ts";

describe("main hero", () => {
  test("[REQ-MAIN-002] the hero shows name, optional role, and bio", () => {
    const profile = parseProfile({
      name: "abindran",
      bio: "Intro copy",
      role: "Systems engineer",
      sameAs: [],
    });
    expect(profile.name).toBe("abindran");
    expect(profile.role).toBe("Systems engineer");
    expect(profile.bio).toBe("Intro copy");
    const source = readRepoFile("apps/main/src/components/Hero.astro");
    expect(source).toContain("profile.name");
    expect(source).toContain("home-role");
    expect(source).toContain('role !== ""');
    expect(source).toContain('bio !== ""');
  });

  test("[REQ-MAIN-002] an empty role is omitted without a placeholder", () => {
    const profile = parseProfile({
      name: "abindran",
      bio: "Intro copy",
      sameAs: [],
    });
    expect(profile.role).toBeUndefined();
    const empty = parseProfile({
      name: "abindran",
      bio: "Intro copy",
      role: "",
      sameAs: [],
    });
    expect(empty.role).toBeUndefined();
  });
});
