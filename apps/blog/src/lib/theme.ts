/**
 * The active color scheme.
 */
export type ThemeName = "light" | "dark";

/**
 * Resolves the active scheme from storage and the system preference.
 *
 * @param stored - The `theme` localStorage value.
 * @param prefersDark - Whether the system scheme is dark.
 * @returns `light` or `dark`.
 */
export function activeTheme(
  stored: string | null,
  prefersDark: boolean,
): ThemeName {
  if (stored === "light" || stored === "dark") {
    return stored;
  }
  return prefersDark ? "dark" : "light";
}

/**
 * Accessible name of the theme toggle.
 *
 * @param theme - The active scheme.
 * @returns `Use light mode` or `Use dark mode`.
 */
export function themeLabel(theme: ThemeName): string {
  return theme === "dark" ? "Use light mode" : "Use dark mode";
}

/**
 * Scheme written when the toggle is activated.
 *
 * @param theme - The active scheme.
 * @returns The other scheme.
 */
export function toggledTheme(theme: ThemeName): ThemeName {
  return theme === "dark" ? "light" : "dark";
}
