import { expect, test } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { siteUrl } from "../fixtures.ts";

test(
  "an unconfigured post has no Giscus widget",
  { tag: "@REQ-READ-007" },
  async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => {
      errors.push(error.message);
    });
    await page.goto(`${siteUrl("blogFixtures")}/posts/fixture-post/`);
    const html = await page.content();
    expect(html).not.toContain("giscus.app/client.js");
    await expect(page.getByRole("heading", { name: "Comments" })).toHaveCount(
      0,
    );
    expect(errors).toEqual([]);
  },
);

test(
  "a blocked Giscus script leaves the entry and the fallback",
  { tag: "@REQ-READ-007" },
  async ({ page }, testInfo) => {
    const port = testInfo.project.name === "iphone-webkit" ? 4818 : 4817;
    const child = startBlog(port);
    try {
      await waitFor(`http://127.0.0.1:${String(port)}/posts/fixture-post/`);
      await page.route("**://giscus.app/**", (route) => route.abort());
      await page.goto(`http://127.0.0.1:${String(port)}/posts/fixture-post/`);
      await expect(page.getByText("Comments are unavailable.")).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Fixture post" }),
      ).toBeVisible();
    } finally {
      child.kill("SIGTERM");
    }
  },
);

function startBlog(port: number): ChildProcess {
  return spawn(
    "pnpm",
    ["exec", "astro", "dev", "--host", "127.0.0.1", "--port", String(port)],
    {
      cwd: "apps/blog",
      env: {
        ...process.env,
        PUBLIC_GISCUS_REPO: "abindran/abindran.com",
        PUBLIC_GISCUS_REPO_ID: "R_test",
        PUBLIC_GISCUS_CATEGORY: "Comments",
        PUBLIC_GISCUS_CATEGORY_ID: "DIC_test",
        BLOG_CONTENT_ROOT: "../../tests/fixtures/blog-content",
        BLOG_PROFILE: "../../tests/fixtures/blog-profile.json",
      },
      stdio: "ignore",
    },
  );
}

async function waitFor(url: string): Promise<void> {
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return;
      }
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  throw new Error(`timed out waiting for ${url}`);
}
