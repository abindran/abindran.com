import { describe, expect, test } from "vitest";
import {
  parseProfile,
  personNode,
  ProfileError,
} from "../../packages/profile/src/index.ts";

describe("profile email", () => {
  test("[REQ-MAIN-005] email is normalized and omitted from Person sameAs", () => {
    const profile = parseProfile({
      name: "abindran",
      bio: "",
      email: "  Hello@Abindran.COM ",
      sameAs: ["https://github.com/abindran"],
    });
    expect(profile.email).toBe("hello@abindran.com");
    const person = personNode(profile);
    expect(person.sameAs).toEqual(["https://github.com/abindran"]);
    expect(person).not.toHaveProperty("email");
  });

  test("[REQ-MAIN-005] invalid email fails parse", () => {
    expect(() =>
      parseProfile({
        name: "abindran",
        bio: "",
        email: "not-an-email",
        sameAs: [],
      }),
    ).toThrow(ProfileError);
  });
});
