import { afterEach, describe, expect, test } from "vitest";
import { getSecret } from "../../apps/blog/src/lib/astro-env-server.ts";

const PROCESS_KEY = "KEYSTATIC_SECRET_TEST_VALUE";
const GLOBAL_KEY = "KEYSTATIC_SECRET_GLOBAL_FALLBACK";

afterEach(() => {
  process.env[PROCESS_KEY] = undefined;
  process.env[GLOBAL_KEY] = undefined;
  Reflect.deleteProperty(process.env, PROCESS_KEY);
  Reflect.deleteProperty(process.env, GLOBAL_KEY);
  Reflect.deleteProperty(globalThis as object, "__env__");
});

describe("astro env server secrets", () => {
  test("[REQ-CMS-001] getSecret reads process.env and ignores empty values", () => {
    expect(getSecret(PROCESS_KEY)).toBeUndefined();
    process.env[PROCESS_KEY] = "";
    expect(getSecret(PROCESS_KEY)).toBeUndefined();
    process.env[PROCESS_KEY] = "present";
    expect(getSecret(PROCESS_KEY)).toBe("present");
  });

  test("[REQ-CMS-001] getSecret falls back to globalThis.__env__ when process.env is unset", () => {
    (globalThis as { __env__?: Record<string, unknown> }).__env__ = {
      [GLOBAL_KEY]: "from-runtime",
    };
    expect(getSecret(GLOBAL_KEY)).toBe("from-runtime");
  });
});
