import { expect, test } from "@playwright/test";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { withKeystaticLock } from "../blog/keystatic-lock.ts";

const cms = "http://127.0.0.1:4814/keystatic/";
const projects = join("apps/main/src/content/projects");
const profilePath = join("packages/profile/profile.json");
const profileBaseline = `${JSON.stringify(
  {
    name: "abindran",
    bio: "",
    sameAs: [],
  },
  null,
  2,
)}\n`;

function cleanup(slug: string): void {
  rmSync(join(projects, `${slug}.yaml`), { force: true });
  writeFileSync(profilePath, profileBaseline);
}

test(
  "Profile and Projects editors restore drafts and publish once",
  { tag: "@REQ-MAIN-006" },
  async ({ page }, testInfo) => {
    test.setTimeout(90_000);
    await withKeystaticLock(async () => {
      const slug = `main-site-${testInfo.project.name}`;
      cleanup(slug);
      await page.goto(`${cms}singleton/profile/`);
      await expect(page.locator("[data-cms-tools]")).toHaveCount(1);
      await page.getByLabel("Role or focus").fill("Systems engineer");
      await page.getByLabel("Email").fill("hello@abindran.com");
      const sameAs = page.getByRole("group", { name: "sameAs" });
      await sameAs.getByRole("button", { name: "Add", exact: true }).click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await dialog.getByLabel("URL").fill("https://github.com/abindran");
      await dialog.getByRole("button", { name: "Add", exact: true }).click();
      await expect(dialog).toHaveCount(0);
      await expect(
        sameAs.getByRole("row", { name: "https://github.com/abindran" }),
      ).toHaveCount(1);
      await expect
        .poll(async () =>
          page.evaluate(() => {
            for (const key of Object.keys(localStorage)) {
              if (!key.startsWith("abindran-cms-draft:")) continue;
              if (!key.includes("profile")) continue;
              const record = JSON.parse(localStorage.getItem(key) || "{}");
              if (
                record.role === "Systems engineer" &&
                record.email === "hello@abindran.com" &&
                String(record.sameAs || "").includes(
                  "https://github.com/abindran",
                )
              ) {
                return "ok";
              }
              return `role:${record.role}|email:${record.email}|sameAs:${record.sameAs}`;
            }
            return "missing";
          }),
        )
        .toBe("ok");
      await page.reload();
      await expect(page.getByRole("status")).toHaveText(
        "Restored unsaved draft.",
        { timeout: 15000 },
      );
      await expect(page.getByLabel("Role or focus")).toHaveValue(
        "Systems engineer",
      );
      await expect(
        sameAs.getByRole("row", { name: "https://github.com/abindran" }),
      ).toHaveCount(1);
      const size = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(size.scroll).toBeLessThanOrEqual(size.client);
      const profileDialogs = await page.locator('[role="dialog"]').count();
      await page.getByRole("button", { name: "Publish" }).first().click();
      await expect
        .poll(async () => page.getByRole("status").textContent(), {
          timeout: 15_000,
        })
        .toMatch(/Saved locally\.|Committed\./);
      expect(await page.locator('[role="dialog"]').count()).toBe(
        profileDialogs,
      );
      await expect
        .poll(() => {
          const saved = JSON.parse(readFileSync(profilePath, "utf8")) as {
            role?: string;
            email?: string;
            sameAs?: string[];
          };
          if (saved.role !== "Systems engineer") return `role:${saved.role}`;
          if (saved.email !== "hello@abindran.com") {
            return `email:${saved.email}`;
          }
          if (!saved.sameAs?.includes("https://github.com/abindran")) {
            return `sameAs:${JSON.stringify(saved.sameAs)}`;
          }
          return "ok";
        })
        .toBe("ok");
      writeFileSync(profilePath, profileBaseline);

      await page.goto(`${cms}collection/projects/create/`);
      await expect(page.locator("[data-cms-tools]")).toHaveCount(1);
      await page.getByLabel("Title").fill(slug);
      await page.getByLabel("Description").fill(`Description for ${slug}`);
      await page.getByRole("textbox", { name: "Order" }).fill("99");
      const links = page.getByRole("group", { name: /^Links/ });
      await links.getByRole("button", { name: "Add", exact: true }).click();
      const linkDialog = page.getByRole("dialog");
      await expect(linkDialog).toBeVisible();
      await linkDialog.getByLabel(/^Label/).fill("Repo");
      await linkDialog
        .getByLabel("Href")
        .fill("https://github.com/abindran/demo");
      await linkDialog
        .getByRole("button", { name: "Add", exact: true })
        .click();
      await expect(linkDialog).toHaveCount(0);
      await expect(
        links.getByRole("row", {
          name: "Repo · https://github.com/abindran/demo",
        }),
      ).toHaveCount(1);
      await expect
        .poll(async () =>
          page.evaluate(() => {
            for (const key of Object.keys(localStorage)) {
              if (!key.startsWith("abindran-cms-draft:")) continue;
              if (!key.includes("projects")) continue;
              const record = JSON.parse(localStorage.getItem(key) || "{}");
              if (
                record.title &&
                String(record.links || "").includes("github.com/abindran/demo")
              ) {
                return "ok";
              }
              return `title:${record.title}|links:${record.links}`;
            }
            return "missing";
          }),
        )
        .toBe("ok");
      await page.reload();
      await expect(page.getByRole("status")).toHaveText(
        "Restored unsaved draft.",
        { timeout: 15000 },
      );
      await expect(page.getByLabel("Title")).toHaveValue(slug);
      const dialogsBefore = await page.locator('[role="dialog"]').count();
      await page.getByRole("button", { name: "Publish" }).first().click();
      await expect
        .poll(async () => page.getByRole("status").textContent(), {
          timeout: 15_000,
        })
        .toMatch(/Saved locally\.|Committed\./);
      expect(await page.locator('[role="dialog"]').count()).toBe(dialogsBefore);
      cleanup(slug);
    });
  },
);
