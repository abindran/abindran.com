import { describe, expect, test } from "vitest";
import {
  activeTheme,
  themeLabel,
  toggledTheme,
} from "../../apps/blog/src/lib/theme.ts";
import { readRepoFile } from "../helpers.ts";

describe("main theme", () => {
  test("[REQ-MAIN-012] the main toggle matches blog theme helpers and storage", () => {
    expect(activeTheme(null, true)).toBe("dark");
    expect(themeLabel("dark")).toBe("Use light mode");
    expect(toggledTheme("dark")).toBe("light");
    expect(activeTheme("light", true)).toBe("light");
    const layout = readRepoFile("apps/main/src/layouts/BaseLayout.astro");
    expect(layout).toContain('localStorage.getItem("theme")');
    expect(layout).toContain("dataset.theme = stored");
    const header = readRepoFile("apps/main/src/components/PageHeader.astro");
    expect(header).toContain("data-theme-toggle");
    expect(header).toContain('localStorage.setItem("theme", next)');
    const styles = readRepoFile("apps/main/src/styles/theme.css");
    expect(styles).toContain(':root[data-theme="dark"]');
    expect(styles).toContain("var(--spacing-touch)");
  });
});
