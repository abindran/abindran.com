import { expect, test } from "@playwright/test";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { withKeystaticLock } from "./keystatic-lock.ts";

const cms = "http://127.0.0.1:4814/keystatic/";
const notes = join("apps/blog/src/content/notes");
const uploads = join("apps/blog/src/assets/uploads");

function png(name: string): string {
  const bytes = Buffer.alloc(10 * 1024);
  Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64",
  ).copy(bytes);
  mkdirSync("/tmp/cms-png", { recursive: true });
  const path = join("/tmp/cms-png", name);
  writeFileSync(path, bytes);
  return path;
}

function cleanup(slug: string): void {
  rmSync(join(notes, `${slug}.mdx`), { force: true });
  rmSync(join(uploads, slug), { recursive: true, force: true });
  rmSync(join(uploads, `${slug}.png`), { force: true });
}

async function addTag(
  page: import("@playwright/test").Page,
  tag: string,
): Promise<void> {
  const tags = page.getByRole("group", { name: "Tags" });
  await tags.getByRole("button", { name: "Add", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("textbox", { name: "Tag" }).fill(tag);
  await dialog.getByRole("button", { name: "Add", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(
    page.getByRole("grid", { name: "Tags" }).getByRole("row", { name: tag }),
  ).toHaveCount(1);
}

test(
  "the editor is usable on touch and shows a preview",
  { tag: ["@REQ-CMS-001", "@REQ-MAIN-006"] },
  async ({ page }, testInfo) => {
    await withKeystaticLock(async () => {
      const slug = `wave-a-touch-${testInfo.project.name}`;
      const response = await page.goto(cms);
      expect([200, 302]).toContain(response?.status() ?? 0);
      await page.waitForLoadState("networkidle");
      await expect(page.locator("[data-cms-tools]")).toHaveCount(0);
      const size = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(size.scroll).toBeLessThanOrEqual(size.client);
      await page.goto(`${cms}collection/notes/create/`);
      await expect(page.locator("[data-cms-tools]")).toHaveCount(1);
      const css = page.locator('link[rel="stylesheet"][href^="/cms."]');
      await expect(css).toHaveCount(1);
      await expect(css).toHaveAttribute("href", /\/cms\.[a-f0-9]+\.css$/);
      await expect(css).toHaveAttribute("integrity", /^sha384-/);
      await expect(css).toHaveAttribute("crossorigin", "anonymous");
      await expect
        .poll(async () =>
          page.locator("[data-cms-tools]").evaluate((node) => {
            const family = getComputedStyle(node).fontFamily.toLowerCase();
            const tokens = family.split(",").map((part) => part.trim());
            const serifOnly = tokens.some(
              (token) =>
                token === "serif" ||
                token === "times" ||
                token.startsWith("times "),
            );
            return serifOnly ? family : "ok";
          }),
        )
        .toBe("ok");
      await page.getByLabel("Title").fill(`Note ${slug}`);
      const [chooser] = await Promise.all([
        page.waitForEvent("filechooser"),
        page.getByRole("button", { name: "Choose file" }).click(),
      ]);
      await chooser.setFiles(png(`${slug}.png`));
      await page.getByLabel("Alt text").fill(`${slug} alt`);
      const preview = page.getByRole("region", {
        name: "Preview",
        exact: true,
      });
      await expect(preview).toContainText(`Note ${slug}`);
      await expect(
        preview.getByRole("img", { name: `${slug} alt` }),
      ).toBeVisible();
      const fitted = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(fitted.scroll).toBeLessThanOrEqual(fitted.client);
      const path = testInfo.outputPath("cms.png");
      await page.screenshot({ fullPage: true, path });
      await testInfo.attach("cms", { path, contentType: "image/png" });
      cleanup(slug);
    });
  },
);

test(
  "a draft survives reload until it is discarded",
  { tag: "@REQ-CMS-002" },
  async ({ page }) => {
    await withKeystaticLock(async () => {
      await page.goto(`${cms}collection/notes/create/`);
      const body = page.getByLabel("Body");
      await body.fill("draft body");
      await page.waitForTimeout(500);
      await page.reload();
      await expect(page.getByRole("status")).toHaveText(
        "Restored unsaved draft.",
      );
      await expect(page.getByLabel("Body")).toHaveText("draft body");
      await page.getByRole("button", { name: "Discard draft" }).click();
      await expect(page.getByLabel("Body")).toHaveText(
        'Start writing or press "/" for commands…',
      );
      await expect
        .poll(() =>
          page.evaluate(() =>
            localStorage.getItem(
              "abindran-cms-draft:/keystatic/collection/notes/create",
            ),
          ),
        )
        .toBeNull();
      await page.addInitScript(() => {
        const open = indexedDB.open.bind(indexedDB);
        indexedDB.open = (name, version) => {
          if (name === "abindran-cms") {
            throw new Error("idb");
          }
          return open(name, version);
        };
      });
      await page.goto(`${cms}collection/notes/create/`);
      await page.getByLabel("Body").fill("draft body");
      await page.waitForTimeout(500);
      await page.reload();
      await expect(page.getByLabel("Body")).toHaveText("draft body");
      await page.getByRole("button", { name: "Discard draft" }).click();
    });
  },
);

test(
  "a draft restores title description body tags and collection",
  { tag: "@REQ-CMS-002" },
  async ({ page }, testInfo) => {
    await withKeystaticLock(async () => {
      const slug = `wave-a-draft-${testInfo.project.name}`;
      cleanup(slug);
      await page.goto(`${cms}collection/notes/create/`);
      await page.getByLabel("Title").fill(slug);
      await page.getByLabel("Slug").fill(`custom-${slug}`);
      await page.getByLabel("Description").fill("Draft description.");
      await page.getByLabel("Body").fill("multi field body");
      for (const tag of ["linux", "systems"]) {
        await addTag(page, tag);
      }
      await expect
        .poll(async () => {
          const raw = await page.evaluate(() =>
            localStorage.getItem(
              "abindran-cms-draft:/keystatic/collection/notes/create",
            ),
          );
          if (raw === null) return "missing";
          const record = JSON.parse(raw) as {
            collection: string;
            title: string;
            slug: string;
            body: string;
            description: string;
            tags: string;
          };
          if (record.collection !== "notes") {
            return `collection:${record.collection}`;
          }
          if (record.title !== slug) return `title:${record.title}`;
          if (record.slug !== `custom-${slug}`) return `slug:${record.slug}`;
          if (record.description !== "Draft description.") {
            return `description:${record.description}`;
          }
          if (record.body !== "multi field body") return `body:${record.body}`;
          if (record.tags !== "linux,systems") return `tags:${record.tags}`;
          return "ok";
        })
        .toBe("ok");
      await page.reload();
      await expect(page.getByRole("status")).toHaveText(
        "Restored unsaved draft.",
        { timeout: 15000 },
      );
      await expect(page.getByLabel("Title")).toHaveValue(slug);
      await expect(page.getByLabel("Slug")).toHaveValue(`custom-${slug}`);
      await expect(page.getByLabel("Description")).toHaveValue(
        "Draft description.",
      );
      await expect(page.getByLabel("Body")).toHaveText("multi field body");
      await expect(
        page.getByRole("grid", { name: "Tags" }).getByRole("row", {
          name: "linux",
        }),
      ).toHaveCount(1);
      await expect(
        page.getByRole("grid", { name: "Tags" }).getByRole("row", {
          name: "systems",
        }),
      ).toHaveCount(1);
      await page.getByRole("button", { name: "Discard draft" }).click();
      await expect(
        page.getByRole("grid", { name: "Tags" }).getByRole("row", {
          name: "linux",
        }),
      ).toHaveCount(0);
      await expect(
        page.getByRole("grid", { name: "Tags" }).getByRole("row", {
          name: "systems",
        }),
      ).toHaveCount(0);

      await page.goto(`${cms}collection/posts/create/`);
      await page.getByLabel("Title").fill(`post-${slug}`);
      await page.getByLabel("Description").fill("Post draft.");
      await page.getByLabel("Body").fill("post body");
      await page.waitForTimeout(500);
      const postStored = await page.evaluate(() =>
        localStorage.getItem(
          "abindran-cms-draft:/keystatic/collection/posts/create",
        ),
      );
      expect(JSON.parse(String(postStored)).collection).toBe("posts");
      await page.getByRole("button", { name: "Discard draft" }).click();
      cleanup(slug);
    });
  },
);

test(
  "one Publish writes the note without a confirm dialog",
  { tag: "@REQ-CMS-003" },
  async ({ page }, testInfo) => {
    await withKeystaticLock(async () => {
      const slug = `wave-a-publish-${testInfo.project.name}`;
      cleanup(slug);
      let dialogs = 0;
      page.on("dialog", () => {
        dialogs += 1;
      });
      await page.goto(`${cms}collection/notes/create/`);
      await page.getByLabel("Title").fill(slug);
      await page.getByLabel("Description").fill("A wave A note.");
      await page.getByRole("button", { name: "Publish" }).first().click();
      await expect(page.locator("[data-cms-tools] [role=status]")).toHaveText(
        "Saved locally.",
      );
      await expect
        .poll(() => existsSync(join(notes, `${slug}.mdx`)))
        .toBe(true);
      expect(dialogs).toBe(0);
      await expect
        .poll(() =>
          page.evaluate(() =>
            localStorage.getItem(
              "abindran-cms-draft:/keystatic/collection/notes/create",
            ),
          ),
        )
        .toBeNull();
      cleanup(slug);
    });
  },
);
