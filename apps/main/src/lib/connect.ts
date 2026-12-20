import type { Profile } from "@abindran/profile";

/**
 * One social or contact link row.
 */
export interface ConnectLink {
  readonly href: string;
  readonly label: string;
}

/**
 * Builds accessible connect links from profile `sameAs` and optional email.
 *
 * @param profile - The shared profile.
 * @returns Link rows. Empty when nothing is configured.
 */
export function connectLinks(profile: Profile): readonly ConnectLink[] {
  const links: ConnectLink[] = profile.sameAs.map((href) => ({
    href,
    label: labelForUrl(href),
  }));
  if (profile.email !== undefined && profile.email !== "") {
    links.push({ href: `mailto:${profile.email}`, label: "Email" });
  }
  return links;
}

/**
 * Derives an accessible label from a social URL hostname.
 *
 * @param href - Absolute https URL.
 * @returns A short label.
 */
export function labelForUrl(href: string): string {
  let host = href;
  try {
    host = new URL(href).hostname.toLowerCase();
  } catch {
    return href;
  }
  if (host === "github.com" || host.endsWith(".github.com")) {
    return "GitHub";
  }
  if (
    host === "x.com" ||
    host === "twitter.com" ||
    host.endsWith(".x.com") ||
    host.endsWith(".twitter.com")
  ) {
    return "X";
  }
  if (host === "linkedin.com" || host.endsWith(".linkedin.com")) {
    return "LinkedIn";
  }
  if (host.startsWith("www.")) {
    return host.slice(4);
  }
  return host;
}

/**
 * Homepage meta description from profile bio when unique and non-empty.
 *
 * @param bio - Profile bio.
 * @param otherDescriptions - Other public main-page descriptions.
 * @returns The description string.
 */
export function homeDescription(
  bio: string,
  otherDescriptions: readonly string[] = [],
): string {
  const fallback = "abindran.com home page.";
  if (bio === "") {
    return fallback;
  }
  if (otherDescriptions.includes(bio)) {
    return fallback;
  }
  return bio;
}
