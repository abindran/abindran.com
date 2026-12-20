import { describe, expect, test } from "vitest";
import { readRepoFile } from "../helpers.ts";

describe("cms config", () => {
  test("[REQ-CMS-001] [REQ-MAIN-006] [REQ-MAIN-007] Keystatic storage is local in dev and GitHub otherwise", () => {
    const source = readRepoFile("apps/blog/keystatic.config.ts");
    expect(source).toContain('kind: "local"');
    expect(source).toContain('kind: "github"');
    expect(source).toContain("abindran/abindran.com");
    expect(source).not.toContain("pathPrefix");
    expect(source).toContain('label: "Posts"');
    expect(source).toContain('label: "Notes"');
    expect(source).toContain('label: "Series"');
    expect(source).toContain('label: "Chapters"');
    expect(source).toContain('label: "Profile"');
    expect(source).toContain('label: "Projects"');
    expect(source).toContain('label: "Role or focus"');
    expect(source).toContain("projectTags");
    expect(source).toContain("^[a-z0-9]+(?:-[a-z0-9]+)*$");
    expect(source).toContain("apps/blog/src/content/posts/*");
    expect(source).toContain("apps/main/src/content/projects/*");
    expect(source).toContain("packages/profile/profile");
    expect(source).not.toContain("content-bridge");
    expect(source).not.toContain("../main/src/content/projects/*");
    expect(source).not.toContain("../../packages/profile/profile");
    expect(source).toContain("fields.mdx");
    expect(source).toContain('label: "Alt text"');
    expect(source).toContain("Add a description of the image.");
    const api = readRepoFile(
      "apps/blog/src/pages/api/keystatic/[...params].ts",
    );
    expect(api).toContain("localBaseDirectory");
    expect(api).toContain("makeHandler");
    const manifest = readRepoFile("apps/blog/public/cms.webmanifest");
    const cms = readRepoFile("apps/blog/public/cms.js");
    const styles = readRepoFile("apps/blog/src/styles/cms.css");
    expect(cms).toContain("abindran-cms-draft-index");
    expect(cms).toContain("clearDraft");
    expect(cms).toContain("isEntryEditorPath");
    expect(cms).toContain('dataset.cmsField = "platform"');
    expect(styles).toContain("[data-cms-tools]");
    expect(styles).toContain('[data-cms-field="platform"]');
    expect(styles).toContain("font-family: var(--font-family-sans)");
    expect(styles).toContain("min-height: var(--spacing-touch)");
    expect(styles).toContain("background-color: var(--color-surface)");
    expect(styles).toContain("border-radius: var(--radius-md)");
    expect(manifest).toContain("Abindran Blog CMS");
    expect(manifest).not.toContain("theme_color");
    expect(manifest).not.toContain("background_color");
  });
});
