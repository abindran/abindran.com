import { describe, expect, test } from "vitest";
import {
  NOT_CONNECTED,
  REQUIRED_ENV,
  main,
  missingEnv,
} from "../../scripts/release/preflight.ts";
import { captureOutput } from "../helpers.ts";

const CONNECTED = {
  CLOUDFLARE_API_TOKEN: "token",
  CLOUDFLARE_ACCOUNT_ID: "account",
  CF_PAGES_PROJECT_MAIN: "abindran-main",
  CF_PAGES_PROJECT_BLOG: "abindran-blog",
};

describe("release:preflight", () => {
  test("[REQ-HAR-012] a missing secret fails with release:preflight: deploy secrets not connected; no tag created", () => {
    expect(NOT_CONNECTED).toBe(
      "release:preflight: deploy secrets not connected; no tag created",
    );
    for (const name of REQUIRED_ENV) {
      const cli = captureOutput(() =>
        main({ ...CONNECTED, [name]: undefined }),
      );
      expect(cli.result).toBe(1);
      expect(cli.stderr).toBe(`${NOT_CONNECTED}\n`);
    }
  });

  test("[REQ-HAR-012] an empty or blank value counts as missing", () => {
    expect(
      missingEnv({
        ...CONNECTED,
        CLOUDFLARE_API_TOKEN: "",
        CF_PAGES_PROJECT_BLOG: "  ",
      }),
    ).toEqual(["CLOUDFLARE_API_TOKEN", "CF_PAGES_PROJECT_BLOG"]);
    expect(missingEnv({})).toEqual([...REQUIRED_ENV]);
  });

  test("[REQ-HAR-012] preflight passes when every secret and variable is set", () => {
    expect(missingEnv(CONNECTED)).toEqual([]);
    const cli = captureOutput(() => main(CONNECTED));
    expect(cli.result).toBe(0);
    expect(cli.stderr).toBe("");
  });
});
