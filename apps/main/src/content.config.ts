import { glob } from "astro/loaders";
import { defineCollection, z } from "astro:content";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(80);
const projectLink = z.object({
  label: z.string().min(1).max(40),
  href: z
    .string()
    .url()
    .refine((value) => value.startsWith("https://")),
});
const project = {
  title: z.string().min(1).max(120),
  description: z.string().min(1).max(280),
  tags: z.array(slug).max(8),
  links: z.array(projectLink).min(1).max(4),
  order: z.number().int().positive(),
  draft: z.boolean().default(false),
};

const root = join(fileURLToPath(new URL(".", import.meta.url)), "content");

const projects = defineCollection({
  loader: glob({ base: join(root, "projects"), pattern: "*.yaml" }),
  schema: z.object(project),
});

export const collections = { projects };
