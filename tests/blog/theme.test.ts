import { describe, expect, test } from "vitest";
import {
  activeTheme,
  themeLabel,
  toggledTheme,
} from "../../apps/blog/src/lib/theme.ts";

describe("theme", () => {
  test("[REQ-READ-006] a dark system with no stored theme offers light mode and the click persists light", () => {
    expect(activeTheme(null, true)).toBe("dark");
    expect(themeLabel("dark")).toBe("Use light mode");
    expect(toggledTheme("dark")).toBe("light");
    expect(activeTheme("light", true)).toBe("light");
    expect(activeTheme("other", false)).toBe("light");
  });
});
