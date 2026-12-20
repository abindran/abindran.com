import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  collectProjectErrors,
  loadProjects,
  publishedProjects,
} from "../../apps/main/src/lib/projects.ts";
import { readRepoFile } from "../helpers.ts";

const FIXTURES = join(process.cwd(), "tests/fixtures/main-projects");

describe("main projects", () => {
  test("[REQ-MAIN-003] published projects sort by order then slug", () => {
    const published = publishedProjects(loadProjects(FIXTURES));
    expect(published.map((project) => project.slug)).toEqual([
      "alpha",
      "beta",
      "folded-delta",
      "block-epsilon",
    ]);
    expect(published[0]?.title).toBe("Alpha project");
    expect(published[0]?.links[0]?.href).toMatch(/^https:\/\//);
    expect(published.some((project) => project.slug === "draft-gamma")).toBe(
      false,
    );
  });

  test("[REQ-MAIN-003] folded and block YAML scalars load as prose", () => {
    const projects = loadProjects(FIXTURES);
    const folded = projects.find((project) => project.slug === "folded-delta");
    const block = projects.find((project) => project.slug === "block-epsilon");
    expect(folded?.description).toContain(
      "Keystatic multiline descriptions dump as folded scalars.",
    );
    expect(block?.description).toContain(
      "Keystatic may dump long descriptions as literal block scalars.",
    );
    expect(folded?.description).not.toMatch(/^[|>]/);
    expect(block?.description).not.toMatch(/^[|>]/);
  });

  test("[REQ-MAIN-003] empty published list uses the exact empty copy", () => {
    expect(publishedProjects([])).toEqual([]);
    const source = readRepoFile("apps/main/src/components/Projects.astro");
    expect(source).toContain("No featured projects yet.");
    expect(collectProjectErrors(FIXTURES)).toEqual([]);
  });
});
