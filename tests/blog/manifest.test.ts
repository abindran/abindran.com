import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { migrate } from "../../scripts/blog/d1-migrate.ts";
import {
  defaultManifestPath,
  main,
  repoRoot,
  viewSlugs,
  writeViewManifest,
} from "../../scripts/blog/view-manifest.ts";
import { ROOT } from "../helpers.ts";

describe("view manifest and migration", () => {
  test("[REQ-ANA-001] the manifest lists published posts and notes and skips a missing binding", () => {
    const root = join(ROOT, "tests/fixtures/blog-content");
    expect(viewSlugs(root)).toEqual([
      "notes/fixture-note",
      "posts/fixture-post",
    ]);
    const dir = mkdtempSync(join(tmpdir(), "views-"));
    const out = join(dir, "view-slugs.json");
    writeViewManifest(root, out);
    expect(JSON.parse(readFileSync(out, "utf8"))).toEqual([
      "notes/fixture-note",
      "posts/fixture-post",
    ]);
    expect(viewSlugs(join(dir, "missing"))).toEqual([]);
    expect(
      main(
        ["--out", join(dir, "again.json")],
        { BLOG_CONTENT_ROOT: root },
        ROOT,
      ),
    ).toBe(0);
    const lines: string[] = [];
    expect(
      migrate(
        ROOT,
        (line) => lines.push(line),
        () => undefined,
      ),
    ).toBe(0);
    expect(lines).toEqual(["d1:migrate: DB binding is not configured"]);
    expect(migrate(ROOT)).toBe(0);
    const relative = join(dir, "relative.json");
    expect(
      main(
        ["--out", "relative.json"],
        { BLOG_CONTENT_ROOT: "tests/fixtures/blog-content" },
        dir,
      ),
    ).toBe(0);
    expect(
      JSON.parse(readFileSync(join(dir, "relative.json"), "utf8")),
    ).toEqual([]);
    void relative;
    const plain = join(dir, "posts");
    mkdirSync(join(dir, "notes"), { recursive: true });
    mkdirSync(plain, { recursive: true });
    writeFileSync(join(plain, "plain.mdx"), "no frontmatter\n");
    writeFileSync(join(plain, "skip.txt"), "nope\n");
    expect(viewSlugs(dir)).toEqual(["posts/plain"]);
    expect(defaultManifestPath(ROOT)).toContain("view-slugs.json");
    expect(repoRoot(dir)).toBe(dir);
    expect(main([], {}, dir)).toBe(0);
  });

  test("[REQ-ANA-001] a configured binding runs the migration SQL", () => {
    const root = mkdtempSync(join(tmpdir(), "d1-"));
    mkdirSync(join(root, "apps/blog/migrations"), { recursive: true });
    writeFileSync(
      join(root, "apps/blog/wrangler.toml"),
      'database_id = "test"\n',
    );
    writeFileSync(
      join(root, "apps/blog/migrations/0001_init.sql"),
      "CREATE TABLE views (slug TEXT);\n",
    );
    const lines: string[] = [];
    const sql: string[] = [];
    expect(
      migrate(
        root,
        (line) => lines.push(line),
        (statement) => {
          sql.push(statement);
        },
      ),
    ).toBe(0);
    expect(lines).toEqual(["d1:migrate: applied"]);
    expect(sql[0]).toContain("CREATE TABLE views");
    writeFileSync(join(root, "apps/blog/wrangler.toml"), 'name = "blog"\n');
    const skipped: string[] = [];
    expect(
      migrate(
        root,
        (line) => skipped.push(line),
        () => undefined,
      ),
    ).toBe(0);
    expect(skipped).toEqual(["d1:migrate: DB binding is not configured"]);
    writeFileSync(
      join(root, "apps/blog/wrangler.toml"),
      'database_id = "test"\n',
    );
    expect(() => migrate(root, () => undefined)).toThrow();
  });
});
