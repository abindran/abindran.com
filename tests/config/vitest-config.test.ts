import { configDefaults } from "vitest/config";
import { describe, expect, test } from "vitest";
import config from "../../vitest.config.ts";
import { readRepoJson } from "../helpers.ts";

const testConfig = config.test ?? {};

describe("vitest config", () => {
  test("[REQ-HAR-005] Vitest includes tests/**/*.test.ts and excludes tests/fixtures/**", () => {
    expect(testConfig.include).toEqual(["tests/**/*.test.ts"]);
    expect(testConfig.exclude).toEqual([
      ...configDefaults.exclude,
      "tests/fixtures/**",
    ]);
  });

  test("[REQ-HAR-005] Vitest runs in node and fails with no tests", () => {
    expect(testConfig.environment).toBe("node");
    expect(testConfig.passWithNoTests).toBe(false);
  });

  test("[REQ-HAR-005] coverage uses v8 over scripts/**/*.ts with text and lcov reports in coverage/ and 90 percent thresholds", () => {
    expect(testConfig.coverage).toEqual({
      provider: "v8",
      include: ["scripts/**/*.ts"],
      reporter: ["text", "lcov"],
      reportsDirectory: "coverage",
      thresholds: { lines: 90, branches: 90, functions: 90, statements: 90 },
    });
  });

  test("[REQ-HAR-005] test and test:coverage run Vitest once", () => {
    const { scripts } = readRepoJson<{ scripts: Record<string, string> }>(
      "package.json",
    );
    expect(scripts["test"]).toBe("vitest run");
    expect(scripts["test:coverage"]).toBe("vitest run --coverage");
  });
});
