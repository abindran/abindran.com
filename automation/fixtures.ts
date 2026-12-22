/**
 * A site served to Playwright from built static output.
 */
export interface ServedSite {
  readonly name: string;
  readonly root: string;
  readonly port: number;
  readonly origin: string;
}

/**
 * Sites served by the Playwright `webServer` entries.
 */
export const SITES = {
  main: {
    name: "main",
    root: "apps/main/dist",
    port: 4810,
    origin: "https://abindran.com",
  },
  blog: {
    name: "blog",
    root: "apps/blog/dist",
    port: 4811,
    origin: "https://blog.abindran.com",
  },
  fixture: {
    name: "fixture",
    root: "tests/fixtures/seo-site",
    port: 4812,
    origin: "https://seo-fixture.test",
  },
  blogFixtures: {
    name: "blogFixtures",
    root: "tests/fixtures/blog-dist",
    port: 4813,
    origin: "https://blog.abindran.com",
  },
  mainActivity: {
    name: "mainActivity",
    root: "tests/fixtures/main-activity-dist",
    port: 4819,
    origin: "https://abindran.com",
  },
  mainActivityEmpty: {
    name: "mainActivityEmpty",
    root: "tests/fixtures/main-activity-empty-dist",
    port: 4820,
    origin: "https://abindran.com",
  },
} as const satisfies Record<string, ServedSite>;

/**
 * Name of a served site.
 */
export type SiteName = keyof typeof SITES;

/**
 * Returns the local origin that serves a site.
 *
 * @param app - The site name.
 * @returns The origin, such as `http://127.0.0.1:4810`.
 */
export function siteUrl(app: SiteName): string {
  return `http://127.0.0.1:${String(SITES[app].port)}`;
}
