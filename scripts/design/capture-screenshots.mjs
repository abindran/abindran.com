import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, webkit, devices } from "@playwright/test";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const out = join(root, "tmp/design-screenshots");
mkdirSync(out, { recursive: true });

const blog = process.env.BLOG_ORIGIN ?? "http://127.0.0.1:4174";
const main = process.env.MAIN_ORIGIN ?? "http://127.0.0.1:4173";

const pages = [
  { name: "main-home", url: `${main}/` },
  { name: "blog-home", url: `${blog}/` },
  { name: "blog-post", url: `${blog}/posts/fixture-post/` },
  { name: "blog-note", url: `${blog}/notes/fixture-note/` },
  { name: "blog-series", url: `${blog}/series/fixture-series/` },
  { name: "blog-tags", url: `${blog}/tags/` },
  { name: "blog-search", url: `${blog}/search/` },
];

async function shoot(browserType, label, contextOptions) {
  const browser = await browserType.launch();
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();
  for (const target of pages) {
    await page.goto(target.url, { waitUntil: "networkidle" });
    await page.evaluate(() => {
      document.documentElement.dataset.theme = "light";
    });
    await page.screenshot({
      path: join(out, `${target.name}-${label}-light.png`),
      fullPage: true,
    });
    await page.evaluate(() => {
      document.documentElement.dataset.theme = "dark";
    });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.screenshot({
      path: join(out, `${target.name}-${label}-dark.png`),
      fullPage: true,
    });
    await page.emulateMedia({ colorScheme: "light" });
  }
  await browser.close();
}

await shoot(chromium, "desktop", {
  viewport: { width: 1280, height: 800 },
  colorScheme: "light",
});
await shoot(webkit, "iphone", {
  ...devices["iPhone 15"],
  colorScheme: "light",
});

console.log(`screenshots written under ${out}`);
