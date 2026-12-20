import { describe, expect, test } from "vitest";
import {
  loadProfile,
  parseProfile,
  personNode,
  ProfileError,
} from "../../packages/profile/src/index.ts";
import { join } from "node:path";

describe("profile parse", () => {
  test("[REQ-MAIN-007] optional role and email stay off Person and committed defaults", () => {
    const committed = loadProfile({}, process.cwd());
    expect(committed).toEqual({
      name: "abindran",
      bio: "",
      sameAs: [],
    });
    const fixture = loadProfile(
      {
        BLOG_PROFILE: join(process.cwd(), "tests/fixtures/main-profile.json"),
      },
      process.cwd(),
    );
    expect(fixture.role).toBe("Systems engineer");
    expect(fixture.email).toBe("hello@abindran.com");
    expect(personNode(fixture).sameAs).toEqual([...fixture.sameAs]);
    expect(personNode(fixture)).not.toHaveProperty("email");
    expect(personNode(fixture)).not.toHaveProperty("role");
  });

  test("[REQ-MAIN-007] non-string role or email fails with the blog profile prefix", () => {
    expect(() =>
      parseProfile({ name: "abindran", bio: "", sameAs: [], role: 1 }),
    ).toThrow(/blog: profile.json: role must be a string/);
    expect(() =>
      parseProfile({ name: "abindran", bio: "", sameAs: [], email: 1 }),
    ).toThrow(ProfileError);
  });

  test("[REQ-MAIN-007] omitted bio is treated as an empty string", () => {
    expect(parseProfile({ name: "abindran", sameAs: [] })).toEqual({
      name: "abindran",
      bio: "",
      sameAs: [],
    });
  });
});
