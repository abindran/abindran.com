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

async function shoot(browserType, label, contextOptions, scheme) {
  const browser = await browserType.launch();
  const context = await browser.newContext({
    ...contextOptions,
    colorScheme: scheme,
  });
  const page = await context.newPage();
  for (const target of pages) {
    await page.goto(target.url, { waitUntil: "networkidle" });
    await page.screenshot({
      path: join(out, `${target.name}-${label}-${scheme}.png`),
      fullPage: true,
    });
  }
  await browser.close();
}

await shoot(
  chromium,
  "desktop",
  { viewport: { width: 1280, height: 800 } },
  "light",
);
await shoot(
  chromium,
  "desktop",
  { viewport: { width: 1280, height: 800 } },
  "dark",
);
await shoot(webkit, "iphone", { ...devices["iPhone 15"] }, "light");
await shoot(webkit, "iphone", { ...devices["iPhone 15"] }, "dark");

console.log(`screenshots written under ${out}`);
