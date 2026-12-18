import { glob } from "astro/loaders";
import { defineCollection, z } from "astro:content";
import { join } from "node:path";
import { contentRoot } from "./lib/entries.ts";

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(80);
const day = z.preprocess(
  (value) => {
    if (value instanceof Date) {
      const year = String(value.getUTCFullYear()).padStart(4, "0");
      const month = String(value.getUTCMonth() + 1).padStart(2, "0");
      const date = String(value.getUTCDate()).padStart(2, "0");
      return `${year}-${month}-${date}`;
    }
    return value;
  },
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
);
const entry = {
  title: z.string().min(1).max(120),
  description: z.string().min(1).max(160),
  publishedAt: day,
  updatedAt: day.optional(),
  tags: z.array(slug).max(8),
  draft: z.boolean().default(false),
};
const seriesEntry = entry;
const chapter = {
  ...entry,
  series: slug,
  order: z.number().int().positive(),
};

const root = contentRoot();

const posts = defineCollection({
  loader: glob({ base: join(root, "posts"), pattern: "*.mdx" }),
  schema: z.object(entry),
});

const notes = defineCollection({
  loader: glob({ base: join(root, "notes"), pattern: "*.mdx" }),
  schema: z.object(entry),
});

const series = defineCollection({
  loader: glob({ base: join(root, "series"), pattern: "*.yaml" }),
  schema: z.object(seriesEntry),
});

const chapters = defineCollection({
  loader: glob({ base: join(root, "chapters"), pattern: "**/*.mdx" }),
  schema: z.object(chapter),
});

export const collections = { posts, notes, series, chapters };
